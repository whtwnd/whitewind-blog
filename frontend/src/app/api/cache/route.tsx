import ResolvePDS from '@/services/PDSResolver'
import { publicFetch } from '@/services/publicFetch'
import { notFound } from 'next/navigation'
import { NextRequest, NextResponse } from 'next/server'
import { Readable } from 'node:stream'

// image cache
export async function GET (request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const did = searchParams.get('did')
  const cid = searchParams.get('cid')
  if (did === null || cid === null) {
    throw new Error()
  }

  const pds = await ResolvePDS(did)
  if (pds === undefined) {
    throw new Error()
  }

  const url = new URL(`https://${pds}/xrpc/com.atproto.sync.getBlob`)
  url.searchParams.set('did', did)
  url.searchParams.set('cid', cid)
  const response = await publicFetch(url)

  const contentType = response.headers['content-type']
  if (response.statusCode !== 200 || contentType === undefined) {
    response.destroy()
    notFound()
  }

  const headers = new Headers()
  headers.set('Content-Type', contentType)
  // Blobs are arbitrary user uploads served from our origin:
  // never let them run scripts or be sniffed as another type
  headers.set('Content-Security-Policy', "default-src 'none'; sandbox")
  headers.set('X-Content-Type-Options', 'nosniff')
  const contentEncoding = response.headers['content-encoding']
  if (contentEncoding !== undefined) {
    headers.set('Content-Encoding', contentEncoding)
  }

  return new NextResponse(Readable.toWeb(response) as ReadableStream, { status: 200, statusText: 'OK', headers })
}
