import { NextResponse } from "next/server";
import prisma from '../../prisma'
import { getSignedInUserId, unauthorized } from "../../lib/auth";

// Search podcasts by name: Apple's public podcast directory (no API key),
// plus podcasts already in Hearsay. Each result carries its RSS feed URL.
export async function GET(req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()

    const q = (req.nextUrl.searchParams.get('q') || '').trim()
    if (q.length < 2) return NextResponse.json([], { status: 200 })

    const [apple, local, mine] = await Promise.all([
        fetch(`https://itunes.apple.com/search?media=podcast&entity=podcast&limit=10&term=${encodeURIComponent(q)}`,
              { signal: AbortSignal.timeout(8000) })
            .then(r => r.ok ? r.json() : { results: [] })
            .then(d => d.results || [])
            .catch(() => []),
        prisma.publication.findMany({
            where: { title: { contains: q, mode: 'insensitive' } },
            select: { title: true, rssFeedUrl: true, imageurl: true },
            take: 5
        }),
        prisma.subscription.findMany({
            where: { userId },
            select: { publication: { select: { rssFeedUrl: true } } }
        })
    ])

    const subscribed = new Set(mine.map(s => s.publication.rssFeedUrl))
    const seen = new Set()
    // Apple may list a show under a different feed address than the one already
    // on Hearsay; show it once, as the Hearsay one
    const titleKey = (t) => (t || '').toLowerCase().replace(/[^a-z0-9]/g, '')
    const hearsayTitles = new Set(local.map(p => titleKey(p.title)))
    const results = []
    const add = (r, fromApple) => {
        if (!r.feedUrl || seen.has(r.feedUrl)) return
        if (fromApple && hearsayTitles.has(titleKey(r.title))) return
        seen.add(r.feedUrl)
        results.push({ ...r, subscribed: subscribed.has(r.feedUrl) })
    }
    local.forEach(p => add({ title: p.title, author: 'Already on Hearsay', feedUrl: p.rssFeedUrl, image: p.imageurl }))
    apple.forEach(p => add({ title: p.collectionName, author: p.artistName, feedUrl: p.feedUrl, image: p.artworkUrl100 }, true))

    return NextResponse.json(results.slice(0, 12), { status: 200 })
}
