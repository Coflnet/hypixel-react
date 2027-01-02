const withMDX = require('@next/mdx')()

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    poweredByHeader: false,
    env: {
        NEXT_PUBLIC_TEST_RUNNER: process.env.NEXT_PUBLIC_TEST_RUNNER ?? 'false'
    },
    // scripts/cypress-prod.sh builds into its own directory so the dev server's .next survives
    distDir: process.env.NEXT_DIST_DIR || '.next',
    // NEXT_OUTPUT=standalone builds a self-contained .next/standalone/server.js (used by the DevServer runtime preview);
    // without it the build is unchanged and the Dockerfile keeps using `next start`
    output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
    // files pages read from process.cwd() at request time, which file tracing cannot see
    outputFileTracingIncludes: {
        '/wiki': ['./app/wiki/docs/**'],
        '/wiki/[slug]': ['./app/wiki/docs/**'],
        '/sitemap.xml': ['./app/wiki/docs/**', './app/guides/*/page.tsx']
    },
    compress: true,
    eslint: {
        ignoreDuringBuilds: true
    },
    basePath: process.env.BASE_PATH,
    images: {
        unoptimized: true,
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'sky.coflnet.com'
            },
            {
                protocol: 'https',
                hostname: '**.coflnet.com'
            },
            {
                protocol: 'https',
                hostname: 'mc-heads.net'
            },
            {
                protocol: 'https',
                hostname: '**.googleusercontent.com'
            }
        ]
    },
    async redirects() {
        return [
            {
                source: '/p/:uuid*',
                destination: '/player/:uuid*',
                permanent: true
            },
            {
                source: '/i/:tag*',
                destination: '/item/:tag*',
                permanent: true
            },
            {
                source: '/a/:auctionUUID*',
                destination: '/auction/:auctionUUID*',
                permanent: true
            },
            {
                // the lava fishing hunting split was merged into Crimson Fishing (SkyPlayerState #99)
                source: '/tasks/crimson-fishing-hunting',
                destination: '/tasks/crimson-fishing',
                permanent: true
            },
            {
                // merged like Crimson Fishing: whether a shard dropped no longer picks the task
                source: '/tasks/ghost-hunting',
                destination: '/tasks/ghost-the-mist',
                permanent: true
            },
            {
                source: '/tasks/bayou-fishing-hunting',
                destination: '/tasks/bayou-fishing',
                permanent: true
            },
            {
                source: '/tasks/water-fishing-hunting',
                destination: '/tasks/water-fishing',
                permanent: true
            }
        ]
    },
    async headers() {
        return [
            {
                source: '/oauth/authorize',
                headers: [
                    { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
                    { key: 'Referrer-Policy', value: 'no-referrer' },
                    { key: 'Cache-Control', value: 'private, no-store' }
                ]
            },
            {
                source: '/:path*',
                headers: [
                    {
                        key: 'X-DNS-Prefetch-Control',
                        value: 'on'
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff'
                    }
                ]
            },
            {
                // icons and the web manifest are served with max-age=0 by default; let browsers keep them for a day
                source: '/:file(favicon\\.ico|manifest\\.json|logo192\\.png|logo512\\.png)',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=86400, stale-while-revalidate=604800'
                    }
                ]
            },
            {
                // the 307 of validateRSCRequestHeaders must never be stored under a page url by a shared cache
                source: '/:path*',
                has: [{ type: 'header', key: 'rsc', value: '1' }],
                missing: [{ type: 'query', key: '_rsc' }],
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'private, no-store'
                    }
                ]
            }
        ]
    },
    modularizeImports: {
        '@mui/material': {
            transform: '@mui/material/{{member}}'
        },
        '@mui/icons-material': {
            transform: '@mui/icons-material/{{member}}'
        }
    },
    experimental: {
        // answer RSC requests whose _rsc param does not match their headers with a redirect, so a shared cache keyed by URL only (Cloudflare) cannot store a flight payload as the page
        validateRSCRequestHeaders: true,
        optimizePackageImports: ['echarts-for-react', 'react-bootstrap', '@mui/icons-material']
    }
}

module.exports = withMDX(nextConfig)
