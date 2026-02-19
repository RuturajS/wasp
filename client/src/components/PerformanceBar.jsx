/**
 * PerformanceBar.jsx — Response time insights displayed below toolbar
 */

import React from 'react';
import useStore from '../store/useStore';
import { Zap, Clock, TrendingUp } from 'lucide-react';
import { formatBytes } from '../utils/requestRunner';

export default function PerformanceBar() {
    const performanceData = useStore((s) => s.performanceData);
    if (!performanceData) return null;

    const { fastest, slowest, avg, items, maxTime } = performanceData;

    return (
        <div className="flex items-center gap-4 px-3 py-1.5 bg-[#111] border-b border-[#2a2a2a] overflow-x-auto flex-shrink-0 animate-fade-in">
            {/* Summary stats */}
            <div className="flex items-center gap-3 flex-shrink-0">
                <div className="flex items-center gap-1 text-[11px]">
                    <Zap size={10} className="text-green-400" />
                    <span className="text-[#666]">Fastest:</span>
                    <span className="text-green-400 font-mono font-medium">{fastest?.time}ms</span>
                    <span className="text-[#444] text-[10px]">({fastest?.name})</span>
                </div>
                <div className="flex items-center gap-1 text-[11px]">
                    <Clock size={10} className="text-red-400" />
                    <span className="text-[#666]">Slowest:</span>
                    <span className="text-red-400 font-mono font-medium">{slowest?.time}ms</span>
                    <span className="text-[#444] text-[10px]">({slowest?.name})</span>
                </div>
                <div className="flex items-center gap-1 text-[11px]">
                    <TrendingUp size={10} className="text-blue-400" />
                    <span className="text-[#666]">Avg:</span>
                    <span className="text-blue-400 font-mono font-medium">{avg}ms</span>
                </div>
            </div>

            {/* Timeline bars */}
            <div className="flex items-center gap-2 overflow-x-auto">
                {items.map((item) => {
                    const pct = maxTime > 0 ? (item.time / maxTime) * 100 : 50;
                    const isFastest = item.id === fastest?.id;
                    const isSlowest = item.id === slowest?.id;
                    return (
                        <div key={item.id} className="flex flex-col gap-0.5 min-w-[60px]">
                            <div className="text-[9px] text-[#555] truncate max-w-[80px]">{item.name}</div>
                            <div className="flex items-center gap-1">
                                <div className="h-1.5 rounded-full bg-[#222] w-[80px] overflow-hidden">
                                    <div
                                        className={`h-full rounded-full ${isSlowest ? 'bg-red-500' : isFastest ? 'bg-green-500' : 'bg-blue-500'}`}
                                        style={{ width: `${Math.max(4, pct)}%` }}
                                    />
                                </div>
                                <span className="text-[9px] font-mono text-[#666]">{item.time}ms</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
