/**
 * ResponseTab.jsx — Response viewer with syntax highlighting, search, tree collapse
 */

import React, { useState, useMemo, useRef } from 'react';
import { formatBytes, statusClass } from '../../utils/requestRunner';
import { formatResponse } from '../../utils/jsonFormatter';

import { Copy, Check, Search, X, Code, List, AlignLeft } from 'lucide-react';

function StatusBadge({ status }) {
    if (!status) return null;
    const cls = statusClass(status);
    return (
        <span className={`font-mono font-bold text-[12px] ${cls} px-1.5 py-0.5 rounded bg-[#1a1a1a] border border-current border-opacity-20`}>
            {status}
        </span>
    );
}

export default function ResponseTab({ win, onCopyResponse }) {
    const { response } = win;
    const [viewMode, setViewMode] = useState('pretty'); // pretty | raw | headers
    const [searchTerm, setSearchTerm] = useState('');
    const [copied, setCopied] = useState(false);
    const searchRef = useRef(null);

    const handleCopy = () => {
        onCopyResponse();
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    const formatted = useMemo(() => {
        if (!response || response.error) return null;
        const contentType = response.headers?.['content-type'] || '';
        return formatResponse(response.body, contentType);
    }, [response]);

    // Filter raw content by search term
    const displayedRaw = useMemo(() => {
        if (!formatted?.raw) return '';
        if (!searchTerm) return formatted.raw;
        const lines = formatted.raw.split('\n');
        return lines.filter((l) => l.toLowerCase().includes(searchTerm.toLowerCase())).join('\n');
    }, [formatted, searchTerm]);

    if (!response) {
        return (
            <div className="flex-1 flex items-center justify-center text-[#333] text-[11px]">
                <div className="text-center">
                    <div className="text-2xl mb-2 opacity-30">▶</div>
                    <div>Hit Send to see the response</div>
                    <div className="text-[10px] mt-1 text-[#2a2a2a]">Ctrl+Enter</div>
                </div>
            </div>
        );
    }

    if (response.error) {
        return (
            <div className="flex-1 flex items-center justify-center p-4">
                <div className="text-center">
                    <div className="text-red-500 text-[12px] font-medium mb-1">Request Failed</div>
                    <div className="text-[#666] text-[11px] font-mono">{response.error}</div>
                    {response.code && <div className="text-[10px] text-[#444] mt-1">Code: {response.code}</div>}
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Response meta bar */}
            <div className="flex items-center gap-2 px-2 py-1 bg-[#0d0d0d] border-b border-[#2a2a2a] flex-shrink-0">
                <StatusBadge status={response.status} />
                {response.statusText && (
                    <span className="text-[10px] text-[#555]">{response.statusText}</span>
                )}
                <div className="h-3 w-px bg-[#2a2a2a]" />
                {response.responseTime != null && (
                    <span className="text-[10px] font-mono text-[#666]">
                        <span className={response.responseTime > 1000 ? 'text-orange-400' : 'text-green-400'}>
                            {response.responseTime}ms
                        </span>
                    </span>
                )}
                {response.size != null && (
                    <span className="text-[10px] font-mono text-[#555]">{formatBytes(response.size)}</span>
                )}

                <div className="flex-1" />

                {/* View mode tabs */}
                <div className="flex gap-0.5">
                    {['pretty', 'raw', 'headers'].map((mode) => (
                        <button
                            key={mode}
                            className={`px-2 py-0.5 text-[10px] rounded ${viewMode === mode ? 'bg-[#222] text-white' : 'text-[#555] hover:text-[#aaa]'}`}
                            onClick={() => setViewMode(mode)}
                        >
                            {mode === 'pretty' ? <Code size={9} /> : mode === 'raw' ? <AlignLeft size={9} /> : <List size={9} />}
                            {' '}{mode}
                        </button>
                    ))}
                </div>

                {/* Search */}
                <div className="flex items-center gap-0.5 bg-[#1a1a1a] border border-[#2a2a2a] rounded px-1.5 py-0.5">
                    <Search size={9} className="text-[#444]" />
                    <input
                        ref={searchRef}
                        className="bg-transparent text-[10px] font-mono text-[#aaa] outline-none w-24 placeholder-[#333]"
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                        <button onClick={() => setSearchTerm('')} className="text-[#444] hover:text-[#aaa]">
                            <X size={8} />
                        </button>
                    )}
                </div>

                {/* Copy */}
                <button className="btn-icon tooltip" data-tip="Copy response" onClick={handleCopy}>
                    {copied ? <Check size={10} className="text-green-400" /> : <Copy size={10} />}
                </button>
            </div>

            {/* Pretty view */}
            {viewMode === 'pretty' && (
                <div className="response-area flex-1">
                    {formatted ? (
                        <div
                            className="json-viewer"
                            dangerouslySetInnerHTML={{ __html: formatted.html }}
                        />
                    ) : (
                        <pre className="text-[#aaa] text-[11px]">{JSON.stringify(response.body, null, 2)}</pre>
                    )}
                </div>
            )}

            {/* Raw view */}
            {viewMode === 'raw' && (
                <div className="response-area flex-1">
                    <pre className="text-[#aaa] text-[11px] whitespace-pre-wrap">
                        {searchTerm ? displayedRaw : (formatted?.raw || JSON.stringify(response.body, null, 2))}
                    </pre>
                </div>
            )}

            {/* Headers view */}
            {viewMode === 'headers' && (
                <div className="flex-1 overflow-auto p-2">
                    {response.headers && Object.entries(response.headers).map(([k, v]) => (
                        <div key={k} className="flex gap-2 py-0.5 border-b border-[#1a1a1a] hover:bg-[#111]">
                            <span className="font-mono text-[11px] text-[#60a5fa] w-48 flex-shrink-0 truncate">{k}</span>
                            <span className="font-mono text-[11px] text-[#aaa] break-all">{String(v)}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
