'use client'

import SummaryCard from "../../ui/Summaries/SummaryCard"
import PendingCard from "../../ui/Summaries/PendingCard"
import AddSubscriptionButton from "../../ui/Subscriptions/AddSubscriptionButton"
import ReadFilter from "../../ui/Summaries/ReadFilter"
import { SessionProvider } from 'next-auth/react'
import { useState, useEffect, useMemo } from 'react'
import { MagnifyingGlassIcon } from '@radix-ui/react-icons'
import { parseSummaryContent } from '../../lib/summaryContent'
import { saveReadStatus, takeLegacyReadIds, clearLegacyReadIds } from '../../lib/readStatus'



export default function Summaries (Component) {
    return (
        <SessionProvider>
            <SummariesInner />
        </SessionProvider>
    )
}

function SummariesInner () {
    const [loading, setLoading] = useState(true)
    const [summaries, setSummaries] = useState([])
    const [pending, setPending] = useState([])
    const [allExpanded, setAllExpanded] = useState(false)
    const [readFilter, setReadFilter] = useState(false)
    const [query, setQuery] = useState('')
    const [podcast, setPodcast] = useState('')


    // While episodes are still being summarized, check back every minute
    useEffect(() => {
        if (pending.length === 0) return
        const timer = setInterval(async () => {
            try {
                const [summariesRes, pendingRes] = await Promise.all([fetch('/api/summaries'), fetch('/api/pending')])
                if (!summariesRes.ok || !pendingRes.ok) return
                const [nextSummaries, nextPending] = await Promise.all([summariesRes.json(), pendingRes.json()])
                setPending(nextPending)
                // Keep read changes made on screen meanwhile; add any new summaries
                setSummaries(curr => {
                    const read = new Map(curr.map(s => [s.id, s.read]))
                    return nextSummaries.map(s => read.has(s.id) ? { ...s, read: read.get(s.id) } : s)
                })
            } catch (error) {
                console.log("refresh failed", error.message)
            }
        }, 60000)
        return () => clearInterval(timer)
    }, [pending.length])

    useEffect(() => {
        const grabSummaries = async () => {
            try {
                const [summariesRes, pendingRes] = await Promise.all([fetch('/api/summaries'), fetch('/api/pending')])
                let response = await summariesRes.json()
                if (pendingRes.ok) setPending(await pendingRes.json())

                // One-time move of read status saved in this browser to the account
                const legacy = new Set(takeLegacyReadIds())
                const toMark = response.filter(s => legacy.has(s.id) && !s.read).map(s => s.id)
                if (legacy.size > 0 && (toMark.length == 0 || await saveReadStatus(toMark, true))) {
                    clearLegacyReadIds()
                    response = response.map(s => legacy.has(s.id) ? { ...s, read: true } : s)
                }

                setSummaries(response)
                setLoading(false)
            }
            catch (error) {
                console.log("error", error.message)
            }
        }
        grabSummaries()
    }, [])


    // Update read status on screen right away, then save it (undo if saving fails)
    const setRead = async (ids, read) => {
        const idSet = new Set(ids)
        const before = summaries
        setSummaries(curr => curr.map(s => idSet.has(s.id) ? { ...s, read } : s))
        if (!(await saveReadStatus(ids, read))) setSummaries(before)
    }

    // Podcasts in the inbox, for the filter menu
    const podcasts = useMemo(() => {
        const byId = new Map()
        summaries.forEach(s => byId.set(s.episode.publication.id, s.episode.publication.title))
        pending.forEach(e => byId.set(e.publication.id, e.publication.title))
        return [...byId].map(([id, title]) => ({ id, title })).sort((a, b) => a.title.localeCompare(b.title))
    }, [summaries, pending])

    // Text to search in each summary: podcast, episode title and the summary itself
    const searchText = useMemo(() => {
        const map = new Map()
        summaries.forEach(s => {
            const c = parseSummaryContent(s.content)
            const parts = [s.episode.publication.title, s.episode.title]
            if (c) parts.push(...c.takeaways, ...c.quotes, ...c.summary)
            map.set(s.id, parts.join(' ').toLowerCase())
        })
        return map
    }, [summaries])

    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const visible = summaries.filter(s =>
        (!podcast || s.episode.publication.id == podcast) &&
        words.every(w => searchText.get(s.id)?.includes(w))
    )
    const visiblePending = pending.filter(e =>
        (!podcast || e.publication.id == podcast) &&
        words.every(w => `${e.publication.title} ${e.title}`.toLowerCase().includes(w))
    )
    const filtering = words.length > 0 || podcast

    if (loading == true) {
        const shimmer =
        'before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1s_infinite] before:bg-gradient-to-r before:from-transparent before:via-gray-100/60 before:to-transparent';
    


        return (
            <div className={`w-full h-full max-w-[1000px] self-center md:mr-24 px-8 ${shimmer}`}>
            <div className="w-full pr-4 mt-5">
                <span className="w-[100%] flex items-center">
                    <div className="w-[70px] h-[70px] rounded-md bg-gray-200 m-2"></div>
                    <span className="grow flex flex-col gap-4 w-full h-[70px] justify-center">
                        <p className="bg-gray-200 w-full h-[30px] mx-2 rounded-md"></p>
                        <p className="bg-gray-200 w-full h-[30px] mx-2 rounded-md"></p>
                    </span>
                </span>
            </div>

            <div className="w-full pr-4 mt-5">
                <span className="w-[100%] flex items-center">
                    <div className="w-[70px] h-[70px] rounded-md bg-gray-200 m-2"></div>
                    <span className="grow flex flex-col gap-4 w-full h-[70px] justify-center">
                        <p className="bg-gray-200 w-full h-[30px] mx-2 rounded-md"></p>
                        <p className="bg-gray-200 w-full h-[30px] mx-2 rounded-md"></p>
                    </span>
                </span>
            </div>
        </div>
        )
    }
    
    else if (summaries.length > 0 || pending.length > 0) {
        return (
            <div className='w-full h-full max-w-[1000px] self-center md:mr-24 overflow-y-auto'>
                <div className="px-6 md:sticky md:top-0 z-30 bg-gray-100 w-full">
                    <span className="z-30 bg-gray-100 flex-col flex justify-between items-start py-2 pr-4 mb-2">
                        <h1 className="text-xl m-0 p-0 mb-1">Your Summaries</h1>
                        <span className="flex">
                            <button className="SmallButton hidden md:block"
                            onClick={() => setAllExpanded(true)}>Expand all</button>
                            <button className="SmallButton hidden md:block"
                            onClick={() => setAllExpanded(false)}>Collapse all</button>
                            <button className="SmallButton hidden md:block"
                            onClick={() => setRead(summaries.filter(s => !s.read).map(s => s.id), true)}>Mark all as read</button>
                            <button className="SmallButton hidden md:block"
                            onClick={() => setRead(summaries.filter(s => s.read).map(s => s.id), false)}>Mark all as unread</button>

                        </span>
                        <span className="w-full flex md:flex-row flex-col md:items-center items-start mt-2 gap-2">
                            <label className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-3 w-full md:w-[320px]">
                                <MagnifyingGlassIcon className="w-4 h-4 text-gray-500 shrink-0" />
                                <input
                                    type="search"
                                    value={query}
                                    onChange={e => setQuery(e.target.value)}
                                    placeholder="Search titles and summaries"
                                    aria-label="Search summaries"
                                    className="w-full py-1 bg-transparent focus:outline-none text-sm"
                                />
                            </label>
                            <select
                                value={podcast}
                                onChange={e => setPodcast(e.target.value)}
                                aria-label="Filter by podcast"
                                className="bg-white border border-gray-200 rounded-full px-3 py-1 text-sm max-w-[220px]"
                            >
                                <option value="">All podcasts</option>
                                {podcasts.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                            </select>
                            <ReadFilter readFilter={readFilter} setReadFilter={setReadFilter} />

                        </span>
                    </span>
                </div>
                <div className="w-full px-8 pt-2">
                {filtering && (
                    <p className="text-sm text-gray-500 mb-2">
                        {visible.length == 0 && visiblePending.length == 0 ? 'No summaries match.' : `${visible.length} ${visible.length == 1 ? 'summary' : 'summaries'}`}
                        {' '}<button className="underline" onClick={() => { setQuery(''); setPodcast('') }}>Clear</button>
                    </p>
                )}
                {visiblePending.map(episode => <PendingCard key={`pending-${episode.id}`} episode={episode} />)}
                {visible.map((summary) => {
                    return (
                    <>
                        <SummaryCard
                        key={summary.id}
                        summary={summary}
                        allExpanded={allExpanded}
                        setAllExpanded={setAllExpanded}
                        onSetRead={setRead}
                        readFilter={readFilter}
                        setReadFilter={setReadFilter}
                        />
                        {/* <hr className="h-[1px] bg-gray-300"/> */}
                    </>
                    )
                }
                )}
                </div>
            </div>
        )
    }

    else {
        return (
            <div className='w-full max-w-[1000px] self-center flex justify-center items-center gap-4'>
                <p className="text-lg">No summaries available yet. </p> 
                <AddSubscriptionButton />
            </div>
        )
    }
}

