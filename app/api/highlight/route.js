import { NextResponse } from "next/server";
import prisma from '../../prisma'
import { getSignedInUserId, unauthorized } from "../../lib/auth";


export async function GET (req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()
    try {
        let summaryId = req.nextUrl.searchParams.get('summaryId')

        let highlights = await prisma.highlight.findMany({
            where: {
                summaryId: parseInt(summaryId),
                userId: userId
            }
        })

        return NextResponse.json(highlights, {
            status: 200
        })
    } catch (error) {
        console.log(error, error.message)
        return NextResponse.json({success: false}, {
            status: 500
        })
    }

}

export async function DELETE (req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()
    let highlightId = parseInt(req.nextUrl.searchParams.get('highlightId'))
    let text = req.nextUrl.searchParams.get('text')

        try{
        await prisma.highlight.delete({
            where: {
                id: highlightId,
                userId: userId
            }
        })
        return NextResponse.json({success:true}, {
            status: 200})
        } catch (error) {
            console.log(error.message)
            return NextResponse.json({success:false}, 
                {status: 500})
        }
}

export async function POST (req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()
    
    try {
        let body = await req.json()
        let summaryId = body.summaryId
        let text = body.text
        let existingHighlights = await prisma.highlight.findMany({
            where: {
                summaryId: parseInt(summaryId),
                userId: userId
            }
        })

        let alreadyExists
        let promises = existingHighlights.map(async (highlight) => {
            if (highlight.content == text) {
                alreadyExists = true
            }
        })
        Promise.all(promises)

        if (alreadyExists) {
            return NextResponse.json({success: false}, {
                status: 500
            })
        }

        
        let highlight = await prisma.highlight.create({
            data: {
                summaryId: parseInt(summaryId),
                content: text,
                userId: userId
            }
        })

        return NextResponse.json({highlight: highlight}, {
            status: 200
        })
    } catch (error) {
        console.log(error, error.message)
        return NextResponse.json({success: false}, {
            status: 500
        })
    }
}