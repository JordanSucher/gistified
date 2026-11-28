// Summaries are stored as JSON text: { takeaways: [], quotes: [], summary: [] }.
// Different models format items differently (a quote can be an object with an
// attribution, the summary can be one string), so turn everything into lists
// of plain strings before rendering.

function itemToText(item) {
    if (item == null) return ""
    if (typeof item === "string") return item
    if (typeof item === "number" || typeof item === "boolean") return String(item)
    if (Array.isArray(item)) return item.map(itemToText).filter(Boolean).join(" ")
    if (typeof item === "object") {
        const text = item.quote ?? item.text ?? item.content ?? item.point ?? item.takeaway
        const who = item.attribution ?? item.speaker ?? item.author ?? item.source
        if (text != null) {
            const body = itemToText(text)
            return who ? `“${body.replace(/^["“]|["”]$/g, "")}” – ${itemToText(who)}` : body
        }
        return Object.values(item).map(itemToText).filter(Boolean).join(" – ")
    }
    return ""
}

function toList(value, { splitParagraphs = false } = {}) {
    if (value == null) return []
    if (typeof value === "string") {
        return splitParagraphs
            ? value.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean)
            : [value]
    }
    if (Array.isArray(value)) return value.map(itemToText).filter(Boolean)
    const text = itemToText(value)
    return text ? [text] : []
}

export function parseSummaryContent(raw) {
    let data = raw
    if (typeof raw === "string") {
        const cleaned = raw.trim().replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "")
        try {
            data = JSON.parse(cleaned)
        } catch {
            return null
        }
    }
    if (!data || typeof data !== "object") return null
    return {
        takeaways: toList(data.takeaways),
        quotes: toList(data.quotes),
        summary: toList(data.summary, { splitParagraphs: true }),
    }
}
