import prisma from '../../prisma'
import { getServerSession } from "next-auth"
import { authOptions } from "../../api/auth/[...nextauth]/authOptions"
import Link from "next/link"
import HighlightCard from "../../ui/Highlights/HighlightCard"

export default async function Summaries () {
    
    let session = await getServerSession(authOptions)
    const userId = session?.user?.id
    if (!userId) return null

    // Only this user's highlights, across every summary of each episode
    const mine = { highlights: { some: { userId } } }
    let episodes = await prisma.episode.findMany({
        where: {
            summaries: { some: mine }
        },
        select: {
            title: true,
            publishedAt: true,
            publication: { select: { title: true, imageurl: true } },
            summaries: {
                where: mine,
                select: {
                    id: true,
                    highlights: {
                        where: { userId },
                        select: { id: true, content: true }
                    }
                }
            }
        },
        orderBy: {
            publishedAt: 'desc'
        }
    });

    if (episodes.length == 0) {
        return (
            <div className='px-8 w-full h-full max-w-[1000px] mt-[10px] self-center mx-24'>
                <h1 className="text-xl m-0 p-0 mb-5">Your Highlights</h1>
                <p>No highlights yet. Select text in a summary and save it to see it here.</p>
            </div>
        )
    }

    return (
        <div className='px-8 w-full h-full max-w-[1000px] mt-[10px] self-center mx-24'>
            <h1 className="text-xl m-0 p-0 mb-5">Your Highlights</h1>
            {episodes.map((episode, index) => {
                return (
                    <HighlightCard key={index} episode={episode} />
                )
            }
            )}
        </div>
    )
}