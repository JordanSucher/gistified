import { NextResponse } from "next/server";
import { getPodDetails } from "../../lib/rss";
import prisma from '../../prisma'
import { getSignedInUserId, unauthorized, isHttpUrl } from "../../lib/auth";


export async function DELETE(req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()

    let body = await req.json()
    let publicationId = parseInt(body.publicationId);

    try {
        // Only ever delete the signed-in user's own subscription
        await prisma.subscription.delete({
            where: {
                userId_publicationId: {
                    userId: userId,
                    publicationId: publicationId
                }
            }
        });

        return NextResponse.json({success: true}, {
            status: 200
        })
    } catch (e) {
        console.log(e, e.message)
        return NextResponse.json({success: false}, {
            status: 500
        })
    }
}

export async function POST(req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()

    let body = await req.json()
    let url = body.url;

    if (!isHttpUrl(url)) {
        return NextResponse.json({success: false, error: "Invalid feed URL"}, {
            status: 400
        })
    }

    try {
        // check if URL exists in DB
        let publication = await prisma.publication.findFirst({
            where: {
                rssFeedUrl: url,
            }
        })

        if (!publication) {
            // if not, fetch podcast details and add it. The hourly Airflow job
            // (process_podcasts) picks up new publications and summarizes them.
            let details = await getPodDetails(url)
            if (!details) {
                return NextResponse.json({success: false, error: "Couldn't read that podcast feed"}, {
                    status: 400
                })
            }
            publication = await prisma.publication.create({
                data: {
                    rssFeedUrl: url,
                    title: details.title,
                    description: details.description,
                    imageurl: details.imageUrl
                }
            })
        }

        // create a subscription with the user and publication
        await prisma.subscription.upsert({
            where: {
                userId_publicationId: {
                    userId: userId,
                    publicationId: publication.id
                }
            },
            update: {},
            create: {
                userId: userId,
                publicationId: publication.id
            }
        })

        return NextResponse.json({success: true}, {
            status: 200
        })
    } catch (e) {
        console.log(e, e.message)
        return NextResponse.json({success: false}, {
            status: 500
        })
    }
}
