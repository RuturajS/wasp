/**
 * HistoryPanel.jsx — Recent requests log
 */

import React from 'react';
import useStore from '../store/useStore';
import { X, Clock, Trash2, ArrowRight } from 'lucide-react';
import { statusClass } from '../utils/requestRunner';

export default function HistoryPanel() {
    const { history, setShowHistory, addWindow, clearHistory } = useStore();

    const restore = (item) => {
        addWindow({
            method: item.method,
            url: item.url,
            name: `History: ${item.method} ${new URL(item.url).pathname}`,
        });
        setShowHistory(false);
    };

    return (
        <div className="fixed inset-y-0 right-0 w-[300px] bg-[#111] border-l border-[#2a2a2a] z-[100] flex flex-col shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a2a]">
                <div className="flex items-center gap-2 font-semibold">
                    <Clock size={14} /> History
                </div>
                <div className="flex items-center gap-1">
                    <button className="btn-icon text-red-400 hover:text-red-300" onClick={clearHistory} title="Clear">
                        <Trash2 size={12} />
                    </button>
                    <button className="btn-icon" onClick={() => setShowHistory(false)}>
                        <X size={14} />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-auto p-2 space-y-1">
                {history.length === 0 ? (
                    <div className="text-center text-[#444] text-[11px] py-8">No history yet</div>
                ) : (
                    history.map((item) => (
                        <div
                            key={item.id}
                            className="group flex flex-col gap-1 p-2 rounded hover:bg-[#1a1a1a] cursor-pointer border border-transparent hover:border-[#333] transition-all"
                            onClick={() => restore(item)}
                        >
                            <div className="flex items-center justify-between">
                                <span className={`text-[10px] font-bold ${methodColor(item.method)}`}>{item.method}</span>
                                <span className="text-[10px] text-[#444]">{new Date(item.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <div className="text-[11px] text-[#aaa] truncate font-mono" title={item.url}>{item.url}</div>
                            <div className="flex items-center justify-between mt-1">
                                <span className={`text-[10px] ${statusClass(item.status)}`}>
                                    {item.status || 'ERR'}
                                </span>
                                <span className="text-[10px] text-[#555]">{item.responseTime}ms</span>
                            </div>
                            <div className="hidden group-hover:flex justify-end mt-1">
                                <span className="text-[9px] text-blue-400 flex items-center gap-1">
                                    Reopen <ArrowRight size={8} />
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

function methodColor(m) {
    if (m === 'GET') return 'text-green-400';
    if (m === 'POST') return 'text-blue-400';
    if (m === 'DELETE') return 'text-red-400';
    if (m === 'PUT') return 'text-orange-400';
    return 'text-purple-400';
}
