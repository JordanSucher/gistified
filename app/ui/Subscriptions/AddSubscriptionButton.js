'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Cross2Icon, MagnifyingGlassIcon } from "@radix-ui/react-icons"

const looksLikeUrl = (s) => /^https?:\/\/\S+$/i.test(s.trim())

export default function AddSubscriptionButton () {
    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState('')
    const [results, setResults] = useState([])
    const [searching, setSearching] = useState(false)
    const [adding, setAdding] = useState(null)
    const [message, setMessage] = useState(null)
    const router = useRouter()

    // Search as you type (after a short pause)
    useEffect(() => {
        const q = query.trim()
        if (q.length < 2 || looksLikeUrl(q)) { setResults([]); setSearching(false); return }
        setSearching(true)
        const controller = new AbortController()
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(`/api/podcast-search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
                setResults(res.ok ? await res.json() : [])
            } catch {}
            setSearching(false)
        }, 300)
        return () => { clearTimeout(timer); controller.abort() }
    }, [query])

    async function subscribe(feedUrl) {
        setAdding(feedUrl)
        setMessage(null)
        const res = await fetch('/api/subscription', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: feedUrl })
        })
        setAdding(null)
        if (res.ok) {
            setResults(curr => curr.map(r => r.feedUrl === feedUrl ? { ...r, subscribed: true } : r))
            setMessage({ ok: true, text: "Subscribed. Summaries of the latest episodes arrive within the hour." })
            router.refresh()
        } else {
            const body = await res.json().catch(() => ({}))
            setMessage({ ok: false, text: body.error || "Couldn't add that podcast. Try again." })
        }
    }

    function onOpenChange(next) {
        setOpen(next)
        if (!next) { setQuery(''); setResults([]); setMessage(null) }
    }

    const q = query.trim()

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Trigger asChild>
                <button className='SmallButton'>Add a subscription</button>
            </Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className='DialogOverlay'/>
                <Dialog.Content className='DialogContent' aria-describedby={undefined}>
                    <span className='w-full flex justify-between '>
                        <Dialog.Title className='DialogTitle'>Add a podcast</Dialog.Title>
                        <Dialog.Close asChild>
                            <Cross2Icon aria-label="Close" className="rounded-md w-6 h-6 text-gray-500 hover:cursor-pointer hover:bg-slate-200 p-1 self-right" />
                        </Dialog.Close>
                    </span>

                    <label className='mt-4 flex items-center gap-2 bg-gray-100 rounded-md px-2'>
                        <MagnifyingGlassIcon className='w-4 h-4 text-gray-500 shrink-0' />
                        <input
                            autoFocus
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            placeholder='Search by name, or paste an RSS feed URL'
                            aria-label='Search podcasts'
                            className='w-full bg-transparent py-2 focus:outline-none'
                        />
                    </label>

                    {message && <p className={`mt-3 text-sm ${message.ok ? 'text-green-700' : 'text-red-600'}`}>{message.text}</p>}

                    {looksLikeUrl(q) && (
                        <button onClick={() => subscribe(q)} disabled={adding === q}
                            className='mt-3 SmallButton'>
                            {adding === q ? 'Adding…' : 'Add this feed'}
                        </button>
                    )}

                    <ul className='mt-3 max-h-[50vh] overflow-y-auto flex flex-col gap-1'>
                        {searching && results.length == 0 && <li className='text-sm text-gray-500 px-1'>Searching…</li>}
                        {!searching && q.length >= 2 && !looksLikeUrl(q) && results.length == 0 &&
                            <li className='text-sm text-gray-500 px-1'>No podcasts found. Try another name, or paste the RSS feed URL.</li>}
                        {results.map(r => (
                            <li key={r.feedUrl} className='flex items-center gap-3 p-1 rounded-md hover:bg-gray-50'>
                                {r.image
                                    ? <img src={r.image} alt="" className='w-12 h-12 rounded shrink-0 object-cover' />
                                    : <div className='w-12 h-12 rounded bg-gray-200 shrink-0' />}
                                <div className='min-w-0 grow'>
                                    <p className='font-semibold text-sm truncate'>{r.title}</p>
                                    <p className='text-xs text-gray-500 truncate'>{r.author}</p>
                                </div>
                                {r.subscribed
                                    ? <span className='text-xs text-gray-500 shrink-0 px-2'>Subscribed</span>
                                    : <button onClick={() => subscribe(r.feedUrl)} disabled={adding !== null}
                                        className='SmallButton shrink-0'>
                                        {adding === r.feedUrl ? 'Adding…' : 'Add'}
                                      </button>}
                            </li>
                        ))}
                    </ul>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
