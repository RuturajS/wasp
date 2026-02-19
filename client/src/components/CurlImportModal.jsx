/**
 * CurlImportModal.jsx — Paste curl to import request
 */

import React, { useState } from 'react';
import useStore from '../store/useStore';
import { parseCurl } from '../utils/curlParser';
import { X, Play } from 'lucide-react';

export default function CurlImportModal() {
    const { addWindow, setShowCurlImport } = useStore();
    const [curl, setCurl] = useState('');
    const [error, setError] = useState(null);

    const handleImport = () => {
        if (!curl.trim()) return;
        try {
            const parsed = parseCurl(curl);
            if (!parsed.url) throw new Error('Could not extract URL from curl');

            // Add new window with parsed data
            addWindow({
                name: `${parsed.method} ${new URL(parsed.url).pathname}`,
                url: parsed.url,
                method: parsed.method,
                headers: parsed.headers.map((h) => ({ ...h, enabled: true, id: Math.random() })),
                bodyType: parsed.bodyType,
                bodyJson: parsed.bodyType === 'json' ? parsed.body : '',
                bodyRaw: parsed.bodyType !== 'json' ? parsed.body : '',
                authType: parsed.authType || 'none',
                authBearer: parsed.authBearer || '',
                authBasicUser: parsed.authBasicUser || '',
                authBasicPass: parsed.authBasicPass || '',
            });

            setShowCurlImport(false);
        } catch (e) {
            setError(e.message);
        }
    };

    return (
        <div className="modal-overlay" onClick={() => setShowCurlImport(false)}>
            <div className="modal-box w-[600px] h-[400px] flex flex-col" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4 border-b border-[#2a2a2a] pb-2 flex-shrink-0">
                    <h2 className="text-sm font-semibold">Import Curl</h2>
                    <button onClick={() => setShowCurlImport(false)}><X size={14} /></button>
                </div>

                <div className="flex-1 flex flex-col min-h-0">
                    <textarea
                        className="flex-1 bg-[#0d0d0d] p-3 text-[11px] font-mono border border-[#333] rounded resize-none focus:border-blue-500 outline-none"
                        placeholder="Paste curl command here..."
                        value={curl}
                        onChange={(e) => { setCurl(e.target.value); setError(null); }}
                    />
                    {error && <div className="text-red-400 text-[11px] mt-2">{error}</div>}
                </div>

                <div className="mt-4 pt-4 border-t border-[#2a2a2a] flex justify-end gap-2 flex-shrink-0">
                    <button className="btn btn-ghost" onClick={() => setShowCurlImport(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleImport} disabled={!curl.trim()}>
                        <Play size={11} /> Import & Create
                    </button>
                </div>
            </div>
        </div>
    );
}
