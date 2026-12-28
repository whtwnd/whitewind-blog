// Server-side only.
// HTTPS GET for hosts chosen by users (e.g. PDS endpoints in DID documents).
// Refuses to connect to anything but public IP addresses, to prevent SSRF.
import { lookup } from 'node:dns'
import { IncomingMessage } from 'node:http'
import { get } from 'node:https'
import { BlockList, isIP, type LookupFunction } from 'node:net'

const MAX_REDIRECTS = 3
const IDLE_TIMEOUT_MS = 30_000

const blockedIPv4 = new BlockList()
for (const [network, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]
] as const) {
  blockedIPv4.addSubnet(network, prefix, 'ipv4')
}

// for IPv6, only global unicast is allowed, minus ranges that are special or embed IPv4 addresses
const globalIPv6 = new BlockList()
globalIPv6.addSubnet('2000::', 3, 'ipv6')
const blockedIPv6 = new BlockList()
blockedIPv6.addSubnet('2001::', 23, 'ipv6')
blockedIPv6.addSubnet('2001:db8::', 32, 'ipv6')
blockedIPv6.addSubnet('2002::', 16, 'ipv6')

export function isPublicAddress (address: string): boolean {
  switch (isIP(address)) {
    case 4:
      return !blockedIPv4.check(address, 'ipv4')
    case 6:
      return globalIPv6.check(address, 'ipv6') && !blockedIPv6.check(address, 'ipv6')
    default:
      return false
  }
}

// Validating inside the lookup of the connection itself prevents DNS rebinding
const publicLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err !== null) {
      callback(err, '')
      return
    }
    if (addresses.length === 0 || !addresses.every(({ address }) => isPublicAddress(address))) {
      callback(new Error(`Refusing to connect to non-public host: ${hostname}`), '')
      return
    }
    if (options.all === true) {
      callback(null, addresses)
    } else {
      callback(null, addresses[0].address, addresses[0].family)
    }
  })
}

async function request (url: URL): Promise<IncomingMessage> {
  if (url.protocol !== 'https:') {
    throw new Error(`Unsupported protocol: ${url.protocol}`)
  }
  // lookup is not called for IP literals, so they have to be checked here
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (isIP(host) !== 0 && !isPublicAddress(host)) {
    throw new Error(`Refusing to connect to non-public host: ${host}`)
  }

  return await new Promise((resolve, reject) => {
    // agent: false so that a connection is never reused without going through the lookup
    const req = get(url, { agent: false, lookup: publicLookup, headers: { 'Accept-Encoding': 'identity' } }, resolve)
    req.setTimeout(IDLE_TIMEOUT_MS, () => req.destroy(new Error('Upstream timeout')))
    req.on('error', reject)
  })
}

export async function publicFetch (url: URL): Promise<IncomingMessage> {
  let current = url
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const response = await request(current)
    const status = response.statusCode ?? 0
    const location = response.headers.location
    if (status < 300 || status >= 400 || location === undefined) {
      return response
    }
    // every redirect target goes through the same checks
    response.destroy()
    current = new URL(location, current)
  }
  throw new Error('Too many redirects')
}
