// An episode whose summary isn't ready: still being summarized, or given up on.
export default function PendingCard ({ episode }) {
    const failed = episode.state === 'failed'
    return (
        <div className='px-4 pt-4 bg-gray-100 rounded-md w-[100%] flex flex-col'>
            <span className="flex justify-start items-start -ml-10">
                <span className="w-10 h-10 shrink-0" aria-hidden="true" />
                <img className="w-[70px] h-[70px] opacity-60" src={episode.publication.imageurl} alt=""/>
                <div className="ml-4 flex flex-col align-middle text-gray-500">
                    <h2 className="text-xs md:text-sm">{episode.publication.title}</h2>
                    {episode.publishedAt && <h2 className="text-xs md:text-sm">{new Date(episode.publishedAt).toDateString()}</h2>}
                    <h3 className="text-sm md:text-xl font-bold">{episode.title}</h3>
                    {failed ? (
                        <p className="mt-1 text-xs md:text-sm text-gray-500">Couldn&apos;t summarize this one.</p>
                    ) : (
                        <p className="mt-1 text-xs md:text-sm text-violet-700 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-violet-600 animate-pulse" aria-hidden="true" />
                            {episode.state === 'fetching' ? 'New podcast. Summaries usually start within a few minutes.' : 'Summarizing. Usually takes 10 to 20 minutes.'}
                        </p>
                    )}
                </div>
            </span>
            <hr className="h-[1px] bg-gray-300 mt-5"/>
        </div>
    )
}
