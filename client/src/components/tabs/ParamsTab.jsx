/**
 * ParamsTab.jsx — Query parameters key-value editor
 */

import React from 'react';
import useStore from '../../store/useStore';
import { Plus, Trash2 } from 'lucide-react';
import { nanoid } from '../../utils/nanoid';

export default function ParamsTab({ win }) {
    const { addKvRow, removeKvRow, updateKvRow } = useStore();

    return (
        <div className="flex-1 overflow-auto p-2">
            <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-[#555] uppercase tracking-wider">Query Parameters</span>
                <button className="btn btn-ghost text-[10px]" onClick={() => addKvRow(win.id, 'params')}>
                    <Plus size={9} /> Add
                </button>
            </div>

            {/* Column headers */}
            <div className="kv-row mb-1">
                <span className="text-[9px] text-[#444] uppercase tracking-wider px-1">Key</span>
                <span className="text-[9px] text-[#444] uppercase tracking-wider px-1">Value</span>
                <span />
            </div>

            {win.params.map((row) => (
                <div key={row.id} className="kv-row">
                    <input
                        className={`input-base font-mono text-[11px] ${!row.enabled ? 'opacity-40' : ''}`}
                        placeholder="param_name"
                        value={row.key}
                        onChange={(e) => updateKvRow(win.id, 'params', row.id, { key: e.target.value })}
                    />
                    <input
                        className={`input-base font-mono text-[11px] ${!row.enabled ? 'opacity-40' : ''}`}
                        placeholder="value"
                        value={row.value}
                        onChange={(e) => updateKvRow(win.id, 'params', row.id, { value: e.target.value })}
                    />
                    <div className="flex gap-0.5">
                        <input
                            type="checkbox"
                            checked={row.enabled}
                            onChange={(e) => updateKvRow(win.id, 'params', row.id, { enabled: e.target.checked })}
                            className="w-3 h-3 accent-blue-500 cursor-pointer"
                            title="Enable/disable"
                        />
                        <button className="btn-icon" onClick={() => removeKvRow(win.id, 'params', row.id)}>
                            <Trash2 size={9} className="text-red-700 hover:text-red-400" />
                        </button>
                    </div>
                </div>
            ))}

            {win.params.length === 0 && (
                <div className="text-[11px] text-[#444] text-center py-4">
                    No params — click Add to create
                </div>
            )}
        </div>
    );
}
