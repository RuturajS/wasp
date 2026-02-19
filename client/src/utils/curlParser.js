/**
 * curlParser.js — Parse curl commands into structured request objects
 */

export function parseCurl(curlStr) {
    const result = {
        method: 'GET',
        url: '',
        headers: [],
        body: '',
        bodyType: 'json',
        params: [],
    };

    // Normalize: remove backslash line continuations
    const normalized = curlStr.replace(/\\\n/g, ' ').replace(/\\\r\n/g, ' ').trim();

    // Extract URL (first unquoted/quoted token that looks like a URL after 'curl')
    const urlMatch = normalized.match(/curl\s+(?:[^\s]+\s+)*(['"]?)(https?:\/\/[^\s'"]+)\1/i);
    if (urlMatch) {
        try {
            const urlObj = new URL(urlMatch[2]);
            // Pull query params out from URL
            urlObj.searchParams.forEach((v, k) => {
                result.params.push({ key: k, value: v });
            });
            // Clean URL
            result.url = urlObj.origin + urlObj.pathname;
        } catch {
            result.url = urlMatch[2];
        }
    }

    // Extract method (-X or --request)
    const methodMatch = normalized.match(/(?:-X|--request)\s+['"]?([A-Z]+)['"]?/i);
    if (methodMatch) {
        result.method = methodMatch[1].toUpperCase();
    }

    // Extract headers (-H or --header)
    const headerRe = /(?:-H|--header)\s+['"]([^'"]+)['"]/g;
    let hm;
    while ((hm = headerRe.exec(normalized)) !== null) {
        const parts = hm[1].split(/:(.+)/);
        if (parts.length >= 2) {
            const key = parts[0].trim();
            const value = parts[1].trim();
            result.headers.push({ key, value });

            // Detect auth
            if (key.toLowerCase() === 'authorization') {
                if (value.startsWith('Bearer ')) {
                    result.authType = 'bearer';
                    result.authBearer = value.slice(7);
                } else if (value.startsWith('Basic ')) {
                    result.authType = 'basic';
                    try {
                        const decoded = atob(value.slice(6));
                        const [u, p] = decoded.split(':');
                        result.authBasicUser = u || '';
                        result.authBasicPass = p || '';
                    } catch { }
                }
            }
        }
    }

    // Extract body (--data, -d, --data-raw, --data-binary)
    const bodyRe = /(?:--data(?:-raw|-binary|-urlencode)?|-d)\s+['"]([^'"]*)['"]/;
    const bodyMatch = normalized.match(bodyRe);
    if (bodyMatch) {
        const rawBody = bodyMatch[1];
        result.body = rawBody;

        // Detect body type
        if (rawBody.trim().startsWith('{') || rawBody.trim().startsWith('[')) {
            result.bodyType = 'json';
            try {
                result.body = JSON.stringify(JSON.parse(rawBody), null, 2);
            } catch { }
        } else if (rawBody.includes('=') && !rawBody.includes('\n')) {
            result.bodyType = 'urlencoded';
        }

        // Infer POST if body present and no explicit method
        if (!methodMatch) {
            result.method = 'POST';
        }
    }

    return result;
}
