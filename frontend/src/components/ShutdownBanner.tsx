import type { JSX } from 'react'

const ANNOUNCEMENT_URL = '/whtwnd.com/3n5p7ft7f3r2i'

export const ShutdownBanner = (): JSX.Element => {
  return (
    <div role='region' aria-label='Service shutdown notice' className='w-full px-4 py-2 bg-amber-100 border-b border-amber-400 text-center text-sm text-amber-900'>
      <p>
        <strong>WhiteWind is shutting down on March 31, 2027.</strong> We recommend moving to another blogging app. Your posts will remain in your PDS.{' '}
        <a href={ANNOUNCEMENT_URL} className='font-semibold underline whitespace-nowrap'>Learn more</a>
      </p>
    </div>
  )
}

export default ShutdownBanner
