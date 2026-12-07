const UNSAFE_CHARACTERS: Record<string, string> = {
    '<': '\\u003c',
    '>': '\\u003e',
    '&': '\\u0026',
    '\u2028': '\\u2028',
    '\u2029': '\\u2029'
}

/** Serialises data to JSON that is safe to embed in a script element: the escapes are valid JSON, so the parsed value is unchanged. */
export function serializeJsonLd(data: unknown): string {
    return JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, character => UNSAFE_CHARACTERS[character])
}

/** Renders a JSON-LD script tag; unsafe characters are escaped so the payload cannot close the script element. */
export function JsonLd({ data }: { data: object | null }) {
    if (!data) {
        return null
    }
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
}
