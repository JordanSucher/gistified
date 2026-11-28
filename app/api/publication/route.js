import { NextResponse } from "next/server";
import { isThisAPodcast } from "../../lib/rss";
import { getSignedInUserId, unauthorized, isHttpUrl } from "../../lib/auth";

export async function GET(req) {
    const userId = await getSignedInUserId()
    if (!userId) return unauthorized()
    let url = req.nextUrl.searchParams.get('url');
    if (!isHttpUrl(url)) {
        return NextResponse.json({isPodcast: false}, { status: 200 });
    }
    return NextResponse.json({isPodcast: await isThisAPodcast(url)}, {
        status: 200
    });   
}


