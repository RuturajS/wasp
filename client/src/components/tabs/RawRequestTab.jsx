/**
 * RawRequestTab.jsx — Shows the raw curl command for the current request
 */

import React from 'react';
import { toCurl } from '../../utils/requestRunner';
import { Copy, Check } from 'lucide-react';

export default function RawRequestTab({ win }) {
    const [copied, setCopied] = React.useState(false);
    const curl = toCurl(win);

    const handleCopy = () => {
        navigator.clipboard.writeText(curl).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        });
    };

    return (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <div className="flex items-center justify-between px-2 py-1 bg-[#0d0d0d] border-b border-[#2a2a2a]">
                <span className="text-[10px] text-[#555] uppercase tracking-wider">Raw curl command</span>
                <button className="btn btn-ghost text-[10px]" onClick={handleCopy}>
                    {copied ? <><Check size={9} className="text-green-400" /> Copied!</> : <><Copy size={9} /> Copy</>}
                </button>
            </div>
            <div className="response-area flex-1">
                <pre className="font-mono text-[11px] text-[#aaa] whitespace-pre-wrap">{curl || '# Fill in a URL to generate curl'}</pre>
            </div>
        </div>
    );
}
