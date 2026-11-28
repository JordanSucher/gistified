import SingleSummary from './SingleSummary'
import { parseSummaryContent } from '../../lib/summaryContent'

export default async function SummaryWrapper ({id}) {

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
    
    let content = parseSummaryContent(summary.content) || { takeaways: [], quotes: [], summary: [] }
        
    return (
        <SingleSummary id={id} Summary={summary} content={content} />
    )
}