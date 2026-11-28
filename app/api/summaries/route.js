import { NextResponse } from "next/server";
import prisma from '../../prisma'
import { getSignedInUserId, unauthorized } from "../../lib/auth";

export async function GET (req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()

    let summaries = await prisma.summary.findMany({
        where: {
        status: 'published',
        episode:{
            publication:{
                subscriptions: {
                    some: {
                        userId: userId
                    }
                }
            }
        }
    },
    include: {
        episode: {
            include: {
                publication: {
                    include: {
                        subscriptions: true
                    }
                }
            }
        }
    },
    orderBy: {
        episode:{
            publishedAt: 'desc'
        }
    }
    })

    return NextResponse.json(summaries, {
        status: 200
    })

}