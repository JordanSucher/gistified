// Client helper: save read/unread for one or more summaries.
export async function saveReadStatus(summaryIds, read) {
    const ids = Array.isArray(summaryIds) ? summaryIds : [summaryIds]
    if (ids.length == 0) return true
    try {
        const res = await fetch('/api/read', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ summaryIds: ids, read })
        })
        return res.ok
    } catch {
        return false
    }
}

// Read status used to live in this browser's localStorage. Return the ids
// marked read there, and forget them, so they can be saved to the account.
export function takeLegacyReadIds() {
    const ids = []
    try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const key = localStorage.key(i)
            const m = key && key.match(/^readStatus_(\d+)$/)
            if (m) {
                if (localStorage.getItem(key) === 'true') ids.push(parseInt(m[1]))
            }
        }
    } catch {}
    return ids
}

export function clearLegacyReadIds() {
    try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const key = localStorage.key(i)
            if (key && /^readStatus_\d+$/.test(key)) localStorage.removeItem(key)
        }
    } catch {}
}
