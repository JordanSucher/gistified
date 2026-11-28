/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone',
    experimental: {
        // Don't reuse a cached copy of a signed-in page when navigating back
        // to it: highlights, subscriptions etc. change between visits.
        staleTimes: {
            dynamic: 0,
        },
    },
}

module.exports = nextConfig
