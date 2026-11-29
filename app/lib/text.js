const NAMED_ENTITIES = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
    rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d', ldquo: '\u201c',
    sbquo: '\u201a', bdquo: '\u201e', ndash: '\u2013', mdash: '\u2014',
    hellip: '\u2026', bull: '\u2022', middot: '\u00b7', copy: '\u00a9',
    reg: '\u00ae', trade: '\u2122', deg: '\u00b0', eacute: '\u00e9',
    egrave: '\u00e8', aacute: '\u00e1', iacute: '\u00ed', oacute: '\u00f3',
    uacute: '\u00fa', ntilde: '\u00f1', uuml: '\u00fc', ouml: '\u00f6',
    auml: '\u00e4', ccedil: '\u00e7',
}

// Turn HTML character references (&rsquo; &#8217; &#x2019;) into the characters.
export function decodeEntities (text) {
    return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, code) => {
        if (code[0] === '#') {
            const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10)
            try { return String.fromCodePoint(n) } catch { return match }
        }
        return NAMED_ENTITIES[code.toLowerCase()] ?? match
    })
}

// Plain text from a feed's HTML: tags removed, entities decoded, spaces tidied.
export function stripHtml (text) {
    if (!text) return ''
    const noTags = String(text).replace(/<br\s*\/?>|<\/p>/gi, ' ').replace(/<[^>]+>/g, '')
    return decodeEntities(noTags).replace(/\s+/g, ' ').trim()
}


export function getSelectionDetails () {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;

    const range = selection.getRangeAt(0);
    const startContainer = range.startContainer;
    const endContainer = range.endContainer;

    // let checking = document.evaluate(startXPath, document, null, 5, null);
    let top = startContainer.parentElement.getBoundingClientRect().top;
    
    return {
        startOffset: range.startOffset,
        endOffset: range.endOffset,
        text: range.toString(),
        top: top
    };
};