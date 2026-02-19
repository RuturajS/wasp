/**
 * jsonFormatter.js — Pretty-print and syntax-highlight JSON/XML responses
 */

/**
 * Pretty format JSON string with syntax highlighting HTML
 */
export function highlightJson(jsonStr) {
    let parsed;
    try {
        parsed = JSON.parse(jsonStr);
    } catch {
        return escapeHtml(jsonStr);
    }
    return jsonToHtml(parsed, 0);
}

function jsonToHtml(value, depth) {
    const indent = '  '.repeat(depth);
    const innerIndent = '  '.repeat(depth + 1);

    if (value === null) return `<span class="json-null">null</span>`;
    if (typeof value === 'boolean') return `<span class="json-boolean">${value}</span>`;
    if (typeof value === 'number') return `<span class="json-number">${value}</span>`;
    if (typeof value === 'string') return `<span class="json-string">"${escapeHtml(value)}"</span>`;

    if (Array.isArray(value)) {
        if (value.length === 0) return '[]';
        const items = value.map((v) => `${innerIndent}${jsonToHtml(v, depth + 1)}`).join(',\n');
        return `[\n${items}\n${indent}]`;
    }

    if (typeof value === 'object') {
        const keys = Object.keys(value);
        if (keys.length === 0) return '{}';
        const items = keys.map((k) => {
            return `${innerIndent}<span class="json-key">"${escapeHtml(k)}"</span>: ${jsonToHtml(value[k], depth + 1)}`;
        }).join(',\n');
        return `{\n${items}\n${indent}}`;
    }

    return String(value);
}

/**
 * Syntax highlight XML
 */
export function highlightXml(xmlStr) {
    return xmlStr
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        // Comments
        .replace(/&lt;!--([\s\S]*?)--&gt;/g, '<span class="xml-comment">&lt;!--$1--&gt;</span>')
        // Tags with attributes
        .replace(/(&lt;\/?[\w:-]+)([\s\S]*?)(\/?&gt;)/g, (_, open, attrs, close) => {
            const highlightedAttrs = attrs.replace(/([\w:-]+)=("(?:[^"]*)")/g,
                '<span class="xml-attr">$1</span>=<span class="xml-value">$2</span>'
            );
            return `<span class="xml-tag">${open}</span>${highlightedAttrs}<span class="xml-tag">${close}</span>`;
        });
}

/**
 * Auto-detect and format response body
 */
export function formatResponse(body, contentType = '') {
    if (!body) return { html: '', type: 'empty' };
    const str = typeof body === 'string' ? body : JSON.stringify(body, null, 2);

    if (contentType.includes('json') || str.trim().startsWith('{') || str.trim().startsWith('[')) {
        try {
            const parsed = JSON.parse(str);
            return { html: jsonToHtml(parsed, 0), type: 'json', raw: JSON.stringify(parsed, null, 2) };
        } catch {
            return { html: escapeHtml(str), type: 'raw', raw: str };
        }
    }

    if (contentType.includes('xml') || str.trim().startsWith('<')) {
        return { html: highlightXml(str), type: 'xml', raw: str };
    }

    return { html: escapeHtml(str), type: 'raw', raw: str };
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
