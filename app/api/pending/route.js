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
                take: EPISODES_PER_FEED,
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
        for (const { summaries, ...episode } of episodes) {
            if (summaries.some(s => s.status === 'published')) continue
            const failed = summaries.some(s => s.content?.includes('"failed"'))
            pending.push({ ...episode, publication, state: failed ? 'failed' : 'summarizing' })
        }
    }
    pending.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))

    return NextResponse.json(pending, { status: 200 })
}
