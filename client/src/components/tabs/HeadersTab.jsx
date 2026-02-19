/**
 * HeadersTab.jsx — HTTP headers key-value editor
 */

import React from 'react';
import useStore from '../../store/useStore';
import { Plus, Trash2, ChevronDown } from 'lucide-react';

const COMMON_HEADERS = [
    'Accept', 'Authorization', 'Content-Type', 'Cache-Control',
    'X-Request-ID', 'X-API-Key', 'Accept-Language', 'User-Agent',
];

export default function HeadersTab({ win }) {
    const { addKvRow, removeKvRow, updateKvRow } = useStore();

    return (
        <div className="flex-1 overflow-auto p-2">
            <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-[#555] uppercase tracking-wider">Request Headers</span>
                <button className="btn btn-ghost text-[10px]" onClick={() => addKvRow(win.id, 'headers')}>
                    <Plus size={9} /> Add
                </button>
            </div>

            <div className="kv-row mb-1">
                <span className="text-[9px] text-[#444] uppercase tracking-wider px-1">Header name</span>
                <span className="text-[9px] text-[#444] uppercase tracking-wider px-1">Value</span>
                <span />
            </div>

            {win.headers.map((row) => (
                <div key={row.id} className="kv-row">
                    <input
                        list={`header-list-${win.id}`}
                        className={`input-base font-mono text-[11px] ${!row.enabled ? 'opacity-40' : ''}`}
                        placeholder="Header-Name"
                        value={row.key}
                        onChange={(e) => updateKvRow(win.id, 'headers', row.id, { key: e.target.value })}
                    />
                    <input
                        className={`input-base font-mono text-[11px] ${!row.enabled ? 'opacity-40' : ''}`}
                        placeholder="value"
                        value={row.value}
                        onChange={(e) => updateKvRow(win.id, 'headers', row.id, { value: e.target.value })}
                    />
                    <div className="flex gap-0.5">
                        <input
                            type="checkbox"
                            checked={row.enabled}
                            onChange={(e) => updateKvRow(win.id, 'headers', row.id, { enabled: e.target.checked })}
                            className="w-3 h-3 accent-blue-500 cursor-pointer"
                        />
                        <button className="btn-icon" onClick={() => removeKvRow(win.id, 'headers', row.id)}>
                            <Trash2 size={9} className="text-red-700 hover:text-red-400" />
                        </button>
                    </div>
                </div>
            ))}

            <datalist id={`header-list-${win.id}`}>
                {COMMON_HEADERS.map((h) => <option key={h} value={h} />)}
            </datalist>
        </div>
    );
}
