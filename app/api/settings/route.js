import { NextResponse } from "next/server";
import prisma from '../../prisma'
import { getSignedInUserId, unauthorized } from "../../lib/auth";


export async function POST(req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()
    let body = await req.json()

    let emailPreference = body.emailPref


    try {
        await prisma.user.update({
            where: {
                id: userId
            },
            data: {
                emailPreference: emailPreference
            }
        })

        return NextResponse.json({success: true}, {
            status: 200
        })
    } catch (e) {
        console.log("error", e, e.message)
        return NextResponse.json({success: false}, {
            status: 500
        })
    }

}