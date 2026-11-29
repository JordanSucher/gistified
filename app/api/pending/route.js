import { NextResponse } from "next/server";
import prisma from '../../prisma'
import { getSignedInUserId, unauthorized } from "../../lib/auth";

// The pipeline looks at each podcast's newest few episodes (EPISODES_PER_FEED in
// gistified-server). Any of those without a published summary is still on its way,
// unless the pipeline gave up on it: then it leaves a summary row with status
// "processing" whose content is {"failed": true}.
const EPISODES_PER_FEED = 3

export async function GET () {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()

    const publications = await prisma.publication.findMany({
        where: { subscriptions: { some: { userId } } },
        select: {
            id: true,
            title: true,
            imageurl: true,
            episodes: {
                orderBy: { publishedAt: 'desc' },
                take: EPISODES_PER_FEED * 3,
                select: {
                    id: true,
                    title: true,
                    publishedAt: true,
                    summaries: { select: { status: true, content: true } },
                },
            },
        },
    })

    const pending = []
    for (const { episodes, ...publication } of publications) {
        // When a feed changes its audio links, the same episode can be stored twice
        // under different URLs, so group copies by title and date.
        const groups = new Map()
        for (const episode of episodes) {
            const key = `${episode.title}|${episode.publishedAt}`
            if (!groups.has(key)) groups.set(key, [])
            groups.get(key).push(episode)
        }
        for (const copies of [...groups.values()].slice(0, EPISODES_PER_FEED)) {
            const summaries = copies.flatMap(c => c.summaries)
            if (summaries.some(s => s.status === 'published')) continue
            const { summaries: _, ...episode } = copies[0]
            const failed = summaries.some(s => s.content?.includes('"failed"'))
            pending.push({ ...episode, publication, state: failed ? 'failed' : 'summarizing' })
        }
    }
    pending.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))

    return NextResponse.json(pending, { status: 200 })
}
