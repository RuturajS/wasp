/**
 * CompareView.jsx — Side-by-side request comparison
 */

import React, { useMemo } from 'react';
import useStore from '../store/useStore';
import { diffLines } from 'diff';
import { statusClass } from '../utils/requestRunner';
import { formatResponse } from '../utils/jsonFormatter';
import { X, ArrowRight } from 'lucide-react';

export default function CompareView() {
    const { windows, compareWindowIds, closeCompareView } = useStore();

    const selectedWindows = useMemo(() =>
        compareWindowIds.map((id) => windows.find((w) => w.id === id)).filter(Boolean),
        [windows, compareWindowIds]
    );

    if (selectedWindows.length < 2) return null;

    // We compare the first two selected windows
    const left = selectedWindows[0];
    const right = selectedWindows[1];

    // Diff helper
    const renderDiff = (str1, str2) => {
        if (!str1 && !str2) return <span className="text-[#444] italic">Empty</span>;
        const diff = diffLines(String(str1 || ''), String(str2 || ''));
        return diff.map((part, i) => {
            const color = part.added ? 'diff-added' : part.removed ? 'diff-removed' : '';
            return (
                <span key={i} className={color}>
                    {part.value}
                </span>
            );
        });
    };

    // Compare simple value
    const compareValue = (v1, v2) => {
        if (v1 === v2) return <span className="text-[#aaa]">{v1}</span>;
        return (
            <div className="flex items-center gap-2">
                <span className="diff-removed px-1 rounded">{v1 || 'null'}</span>
                <ArrowRight size={10} className="text-[#555]" />
                <span className="diff-added px-1 rounded">{v2 || 'null'}</span>
            </div>
        );
    };

    // Compare Headers
    const allHeaderKeys = useMemo(() => {
        const keys = new Set([
            ...(left.response?.headers ? Object.keys(left.response.headers) : []),
            ...(right.response?.headers ? Object.keys(right.response.headers) : []),
        ]);
        return Array.from(keys).sort();
    }, [left, right]);

    // Body diff
    const leftBody = left.response ? formatResponse(left.response.body).raw : '';
    const rightBody = right.response ? formatResponse(right.response.body).raw : '';

    return (
        <div className="fixed inset-0 bg-[#0d0d0d] z-50 flex flex-col animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#2a2a2a] bg-[#111]">
                <div className="font-semibold text-white">Compare Requests</div>
                <button className="btn btn-ghost" onClick={closeCompareView}>
                    <X size={14} /> Close
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden flex">
                {/* Left Panel */}
                <div className="flex-1 flex flex-col border-r border-[#2a2a2a] overflow-hidden">
                    <div className="px-3 py-2 bg-[#141414] border-b border-[#2a2a2a] font-mono text-[11px] font-bold text-blue-400 truncate">
                        {left.method} {left.url}
                    </div>
                    <div className="flex-1 overflow-auto p-3 space-y-4">
                        {/* Meta */}
                        <div className="text-[12px] font-mono grid grid-cols-2 gap-2">
                            <div className="text-[#666]">Status</div>
                            <div className={statusClass(left.response?.status)}>{left.response?.status} {left.response?.statusText}</div>
                            <div className="text-[#666]">Time</div>
                            <div>{left.response?.responseTime}ms</div>
                            <div className="text-[#666]">Size</div>
                            <div>{left.response?.size} B</div>
                        </div>
                        {/* Body */}
                        <div>
                            <div className="text-[10px] text-[#555] uppercase tracking-wider mb-1">Body</div>
                            <pre className="text-[11px] font-mono text-[#aaa] whitespace-pre-wrap bg-[#111] p-2 rounded border border-[#222]">
                                {leftBody || <span className="text-[#444] italic">No body</span>}
                            </pre>
                        </div>
                    </div>
                </div>

                {/* Comparison Center (Diff view) */}
                <div className="flex-[2] flex flex-col bg-[#0a0a0a] overflow-hidden">
                    <div className="px-3 py-2 bg-[#111] border-b border-[#2a2a2a] text-center text-[11px] font-medium text-[#666]">
                        Differences
                    </div>
                    <div className="flex-1 overflow-auto p-4 font-mono text-[11px]">

                        {/* Meta Diff */}
                        <div className="mb-6">
                            <div className="text-[10px] text-[#555] uppercase tracking-wider mb-2 border-b border-[#222] pb-1">Metadata</div>
                            <div className="grid grid-cols-[100px_1fr] gap-y-2">
                                <div className="text-[#666]">Method</div>
                                <div>{compareValue(left.method, right.method)}</div>
                                <div className="text-[#666]">URL</div>
                                <div>{compareValue(left.url, right.url)}</div>
                                <div className="text-[#666]">Status</div>
                                <div>{compareValue(left.response?.status, right.response?.status)}</div>
                                <div className="text-[#666]">Time</div>
                                <div>{compareValue(left.response?.responseTime + 'ms', right.response?.responseTime + 'ms')}</div>
                            </div>
                        </div>

                        {/* Headers Diff */}
                        <div className="mb-6">
                            <div className="text-[10px] text-[#555] uppercase tracking-wider mb-2 border-b border-[#222] pb-1">Headers</div>
                            <div className="space-y-1">
                                {allHeaderKeys.map((key) => {
                                    const lv = left.response?.headers?.[key];
                                    const rv = right.response?.headers?.[key];
                                    if (lv === rv) return null; // Hide identical headers
                                    return (
                                        <div key={key} className="grid grid-cols-[120px_1fr] gap-2 hover:bg-[#111] p-1 rounded">
                                            <div className="text-blue-400 truncate text-[10px]">{key}</div>
                                            <div>{compareValue(String(lv || ''), String(rv || ''))}</div>
                                        </div>
                                    );
                                })}
                                {allHeaderKeys.every(k => left.response?.headers?.[k] === right.response?.headers?.[k]) && (
                                    <div className="text-[#444] italic">No header differences</div>
                                )}
                            </div>
                        </div>

                        {/* Body Diff */}
                        <div>
                            <div className="text-[10px] text-[#555] uppercase tracking-wider mb-2 border-b border-[#222] pb-1">Body Diff</div>
                            <pre className="whitespace-pre-wrap bg-[#111] p-2 rounded border border-[#222]">
                                {renderDiff(leftBody, rightBody)}
                            </pre>
                        </div>
                    </div>
                </div>

                {/* Right Panel */}
                <div className="flex-1 flex flex-col border-l border-[#2a2a2a] overflow-hidden">
                    <div className="px-3 py-2 bg-[#141414] border-b border-[#2a2a2a] font-mono text-[11px] font-bold text-orange-400 truncate">
                        {right.method} {right.url}
                    </div>
                    <div className="flex-1 overflow-auto p-3 space-y-4">
                        {/* Meta */}
                        <div className="text-[12px] font-mono grid grid-cols-2 gap-2">
                            <div className="text-[#666]">Status</div>
                            <div className={statusClass(right.response?.status)}>{right.response?.status} {right.response?.statusText}</div>
                            <div className="text-[#666]">Time</div>
                            <div>{right.response?.responseTime}ms</div>
                            <div className="text-[#666]">Size</div>
                            <div>{right.response?.size} B</div>
                        </div>
                        {/* Body */}
                        <div>
                            <div className="text-[10px] text-[#555] uppercase tracking-wider mb-1">Body</div>
                            <pre className="text-[11px] font-mono text-[#aaa] whitespace-pre-wrap bg-[#111] p-2 rounded border border-[#222]">
                                {rightBody || <span className="text-[#444] italic">No body</span>}
                            </pre>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
