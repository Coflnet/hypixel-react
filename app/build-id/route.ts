// Production routes /api/* to SkyApi, so the browser needs a path served by Next.js.
export { GET } from '../api/build-id/route'
export const dynamic = 'force-dynamic'
