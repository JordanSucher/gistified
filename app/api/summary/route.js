import { NextResponse } from "next/server";
import prisma from '../../prisma'
import { getSignedInUserId, unauthorized } from "../../lib/auth";


export async function GET (req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()
    let id = req.nextUrl.searchParams.get('id')

    let summary = await prisma.summary.findUnique({
        where: {
            id: parseInt(id)
        },
        include: {
            episode: {
                include: {
                    publication: true
                }
            }
        }
    })

    return NextResponse.json(summary, {
        status: 200
    })
}