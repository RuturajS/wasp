/**
 * BodyTab.jsx — Request body editor with multiple modes
 * Supports: JSON (Monaco), Raw, Form-data, URL-encoded, GraphQL
 */

import React, { Suspense } from 'react';
import useStore from '../../store/useStore';
import { Plus, Trash2 } from 'lucide-react';

// Lazy load Monaco to avoid blocking initial render
const MonacoEditor = React.lazy(() => import('@monaco-editor/react'));

const BODY_TYPES = [
    { value: 'json', label: 'JSON' },
    { value: 'raw', label: 'Raw' },
    { value: 'form', label: 'Form-data' },
    { value: 'urlencoded', label: 'URL-encoded' },
    { value: 'graphql', label: 'GraphQL' },
];

const EDITOR_OPTIONS = {
    minimap: { enabled: false },
    fontSize: 12,
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
    lineNumbers: 'on',
    scrollBeyondLastLine: false,
    wordWrap: 'on',
    automaticLayout: true,
    padding: { top: 6 },
    renderLineHighlight: 'none',
    contextmenu: false,
    scrollbar: { verticalScrollbarSize: 4, horizontalScrollbarSize: 4 },
};

export default function BodyTab({ win }) {
    const { updateWindow, addKvRow, removeKvRow, updateKvRow } = useStore();
    const { bodyType } = win;

    return (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Body type selector */}
            <div className="flex items-center gap-0 border-b border-[#2a2a2a] px-2 bg-[#0d0d0d]">
                {BODY_TYPES.map((t) => (
                    <button
                        key={t.value}
                        className={`px-3 py-1 text-[10px] font-medium transition-colors ${bodyType === t.value
                                ? 'text-blue-400 border-b border-blue-500 -mb-px'
                                : 'text-[#555] hover:text-[#aaa]'
                            }`}
                        onClick={() => updateWindow(win.id, { bodyType: t.value })}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* JSON editor */}
            {bodyType === 'json' && (
                <div className="flex-1 min-h-0">
                    <Suspense fallback={<div className="p-3 text-[11px] text-[#555]">Loading editor...</div>}>
                        <MonacoEditor
                            height="100%"
                            language="json"
                            theme="vs-dark"
                            value={win.bodyJson}
                            onChange={(v) => updateWindow(win.id, { bodyJson: v || '' })}
                            options={EDITOR_OPTIONS}
                        />
                    </Suspense>
                </div>
            )}

            {/* Raw editor */}
            {bodyType === 'raw' && (
                <div className="flex-1 min-h-0">
                    <Suspense fallback={<div className="p-3 text-[11px] text-[#555]">Loading editor...</div>}>
                        <MonacoEditor
                            height="100%"
                            language="plaintext"
                            theme="vs-dark"
                            value={win.bodyRaw}
                            onChange={(v) => updateWindow(win.id, { bodyRaw: v || '' })}
                            options={EDITOR_OPTIONS}
                        />
                    </Suspense>
                </div>
            )}

            {/* Form-data */}
            {bodyType === 'form' && (
                <div className="flex-1 overflow-auto p-2">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-[#555]">Form Fields</span>
                        <button className="btn btn-ghost text-[10px]" onClick={() => addKvRow(win.id, 'bodyForm')}>
                            <Plus size={9} /> Add Field
                        </button>
                    </div>
                    {win.bodyForm.map((row) => (
                        <div key={row.id} className="kv-row">
                            <input className="input-base font-mono text-[11px]" placeholder="field_name"
                                value={row.key} onChange={(e) => updateKvRow(win.id, 'bodyForm', row.id, { key: e.target.value })} />
                            <input className="input-base font-mono text-[11px]" placeholder="value"
                                value={row.value} onChange={(e) => updateKvRow(win.id, 'bodyForm', row.id, { value: e.target.value })} />
                            <div className="flex gap-0.5">
                                <input type="checkbox" checked={row.enabled}
                                    onChange={(e) => updateKvRow(win.id, 'bodyForm', row.id, { enabled: e.target.checked })}
                                    className="w-3 h-3 accent-blue-500" />
                                <button className="btn-icon" onClick={() => removeKvRow(win.id, 'bodyForm', row.id)}>
                                    <Trash2 size={9} className="text-red-700" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* URL Encoded */}
            {bodyType === 'urlencoded' && (
                <div className="flex-1 overflow-auto p-2">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-[#555]">URL-encoded params</span>
                        <button className="btn btn-ghost text-[10px]" onClick={() => addKvRow(win.id, 'bodyUrlEncoded')}>
                            <Plus size={9} /> Add
                        </button>
                    </div>
                    {win.bodyUrlEncoded.map((row) => (
                        <div key={row.id} className="kv-row">
                            <input className="input-base font-mono text-[11px]" placeholder="key"
                                value={row.key} onChange={(e) => updateKvRow(win.id, 'bodyUrlEncoded', row.id, { key: e.target.value })} />
                            <input className="input-base font-mono text-[11px]" placeholder="value"
                                value={row.value} onChange={(e) => updateKvRow(win.id, 'bodyUrlEncoded', row.id, { value: e.target.value })} />
                            <div className="flex gap-0.5">
                                <input type="checkbox" checked={row.enabled}
                                    onChange={(e) => updateKvRow(win.id, 'bodyUrlEncoded', row.id, { enabled: e.target.checked })}
                                    className="w-3 h-3 accent-blue-500" />
                                <button className="btn-icon" onClick={() => removeKvRow(win.id, 'bodyUrlEncoded', row.id)}>
                                    <Trash2 size={9} className="text-red-700" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* GraphQL */}
            {bodyType === 'graphql' && (
                <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 min-h-0">
                        <div className="text-[9px] text-[#555] px-2 pt-1 pb-0.5 uppercase tracking-wider">Query</div>
                        <Suspense fallback={<div className="p-2 text-[11px] text-[#555]">Loading...</div>}>
                            <MonacoEditor
                                height="60%"
                                language="graphql"
                                theme="vs-dark"
                                value={win.graphqlQuery}
                                onChange={(v) => updateWindow(win.id, { graphqlQuery: v || '' })}
                                options={{ ...EDITOR_OPTIONS, lineNumbers: 'off' }}
                            />
                        </Suspense>
                        <div className="text-[9px] text-[#555] px-2 pt-1 pb-0.5 uppercase tracking-wider border-t border-[#2a2a2a]">Variables (JSON)</div>
                        <Suspense fallback={null}>
                            <MonacoEditor
                                height="40%"
                                language="json"
                                theme="vs-dark"
                                value={win.graphqlVariables}
                                onChange={(v) => updateWindow(win.id, { graphqlVariables: v || '' })}
                                options={{ ...EDITOR_OPTIONS, lineNumbers: 'off' }}
                            />
                        </Suspense>
                    </div>
                </div>
            )}
        </div>
    );
}
