import { NextResponse } from "next/server";
import prisma from '../../prisma'
import { getSignedInUserId, unauthorized } from "../../lib/auth";

// Mark summaries read or unread for the signed-in user.
// Body: { summaryIds: number[], read: boolean }
export async function POST(req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()

    let body = await req.json()
    const read = body.read === true
    const summaryIds = [...new Set((body.summaryIds || []).map(Number).filter(Number.isInteger))]
    if (summaryIds.length == 0 || summaryIds.length > 1000) {
        return NextResponse.json({ success: false, error: "summaryIds must list 1-1000 ids" }, { status: 400 })
    }

    try {
        // Only summaries that exist; then insert missing rows and update the rest.
        const existing = await prisma.summary.findMany({
            where: { id: { in: summaryIds } },
            select: { id: true }
        })
        const ids = existing.map(s => s.id)
        await prisma.$transaction([
            prisma.userSummary.createMany({
                data: ids.map(summaryId => ({ userId, summaryId, read })),
                skipDuplicates: true
            }),
            prisma.userSummary.updateMany({
                where: { userId, summaryId: { in: ids } },
                data: { read }
            })
        ])
        return NextResponse.json({ success: true, updated: ids.length }, { status: 200 })
    } catch (e) {
        console.log(e, e.message)
        return NextResponse.json({ success: false }, { status: 500 })
    }
}
