import { NextResponse } from "next/server";
import prisma from '../../prisma'
import { getSignedInUserId, unauthorized } from "../../lib/auth";

export async function GET(req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()

    let newflag = req.nextUrl.searchParams.get("new")
    let publications
    if (newflag=="true") {
        publications = await prisma.publication.findMany({
            include: {
                subscriptions: true
            },
            where: {
                subscriptions: {
                    none: {
                        userId: userId
                    }
                }
            }
        })

    } else {
        publications = await prisma.publication.findMany()
    }

    
    return NextResponse.json(publications, {
        status: 200
    })
}