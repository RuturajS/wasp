/**
 * RequestWindow.jsx — Draggable/resizable API request window
 * This is the primary UI component — each window is an independent request
 */

import React, { useCallback, useRef, useState } from 'react';
import { Rnd } from 'react-rnd';
import useStore from '../store/useStore';
import { runRequest, toCurl, formatBytes, statusClass } from '../utils/requestRunner';
import ParamsTab from '../components/tabs/ParamsTab';
import HeadersTab from '../components/tabs/HeadersTab';
import BodyTab from '../components/tabs/BodyTab';
import AuthTab from '../components/tabs/AuthTab';
import ResponseTab from '../components/tabs/ResponseTab';
import RawRequestTab from '../components/tabs/RawRequestTab';
import {
    Play, X, Copy, Minimize2, Maximize2, CheckSquare, Square,
    ChevronDown, RotateCcw, Clipboard
} from 'lucide-react';

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
const TABS = ['params', 'headers', 'body', 'auth', 'raw', 'response'];

const METHOD_COLOR = {
    GET: 'method-get', POST: 'method-post', PUT: 'method-put',
    PATCH: 'method-patch', DELETE: 'method-delete',
    HEAD: 'method-get', OPTIONS: 'method-post',
};

export default function RequestWindow({ window: win }) {
    const {
        updateWindow, removeWindow, duplicateWindow, bringToFront,
        setWindowPos, setWindowSize, setLoading, setResponse, addHistory,
        settings, selectWindow, compareMode, toggleCompareWindow, compareWindowIds,
        toggleWindowSelection,
    } = useStore((s) => ({
        updateWindow: s.updateWindow,
        removeWindow: s.removeWindow,
        duplicateWindow: s.duplicateWindow,
        bringToFront: s.bringToFront,
        setWindowPos: s.setWindowPos,
        setWindowSize: s.setWindowSize,
        setLoading: s.setLoading,
        setResponse: s.setResponse,
        addHistory: s.addHistory,
        settings: s.settings,
        selectWindow: s.selectWindow,
        compareMode: s.compareMode,
        toggleCompareWindow: s.toggleCompareWindow,
        compareWindowIds: s.compareWindowIds,
        toggleWindowSelection: s.toggleWindowSelection,
    }));

    const [showMethodMenu, setShowMethodMenu] = useState(false);
    const [loopCount, setLoopCount] = useState(3);
    const [loopDelay, setLoopDelay] = useState(500);
    const [showLoopMenu, setShowLoopMenu] = useState(false);
    const nameRef = useRef(null);

    const isCompareSelected = compareWindowIds.includes(win.id);

    // ── Run request ────────────────────────────────────────────────────────
    const handleRun = useCallback(async () => {
        if (!win.url || win.isLoading) return;
        setLoading(win.id, true);
        try {
            const resp = await runRequest(win, settings);
            setResponse(win.id, resp);
            addHistory({ method: win.method, url: win.url, status: resp.status, responseTime: resp.responseTime });
        } catch (err) {
            setResponse(win.id, { error: err.message });
        }
    }, [win, settings]);

    // ── Loop run ───────────────────────────────────────────────────────────
    const handleLoopRun = useCallback(async () => {
        setShowLoopMenu(false);
        for (let i = 0; i < loopCount; i++) {
            if (!win.url) break;
            setLoading(win.id, true);
            try {
                const resp = await runRequest(win, settings);
                setResponse(win.id, resp);
                addHistory({ method: win.method, url: win.url, status: resp.status, responseTime: resp.responseTime });
            } catch (err) {
                setResponse(win.id, { error: err.message });
            }
            if (i < loopCount - 1) await new Promise((r) => setTimeout(r, loopDelay));
        }
    }, [win, settings, loopCount, loopDelay]);

    // Keyboard shortcut: Ctrl+Enter to run
    const handleKeyDown = (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            handleRun();
        }
    };

    // Copy curl
    const handleCopyCurl = () => {
        navigator.clipboard.writeText(toCurl(win)).catch(() => { });
    };

    // Copy response JSON
    const handleCopyResponse = () => {
        if (!win.response) return;
        const body = win.response.bodyRaw || JSON.stringify(win.response.body, null, 2);
        navigator.clipboard.writeText(body).catch(() => { });
    };

    const windowClass = [
        'rnd-window',
        win.isSelected ? 'selected' : '',
        isCompareSelected ? 'compare-selected' : '',
    ].join(' ');

    return (
        <Rnd
            position={{ x: win.x, y: win.y }}
            size={{ width: win.width, height: win.height }}
            minWidth={380}
            minHeight={300}
            bounds="parent"
            dragHandleClassName="window-header"
            style={{ zIndex: win.zIndex, position: 'absolute' }}
            onDragStop={(_, d) => setWindowPos(win.id, d.x, d.y)}
            onResizeStop={(_, __, ref, ___, pos) => {
                setWindowSize(win.id, parseInt(ref.style.width), parseInt(ref.style.height));
                setWindowPos(win.id, pos.x, pos.y);
            }}
            onMouseDown={() => bringToFront(win.id)}
        >
            <div className={windowClass} style={{ width: '100%', height: '100%' }} onKeyDown={handleKeyDown}>

                {/* ── Window Header ────────────────────────────────────────────── */}
                <div className="window-header flex items-center gap-1 px-2 py-1.5 bg-[#141414] border-b border-[#2a2a2a]">
                    {/* Select checkbox */}
                    <button
                        className="btn-icon flex-shrink-0"
                        onClick={(e) => { e.stopPropagation(); compareMode ? toggleCompareWindow(win.id) : toggleWindowSelection(win.id); }}
                        title={compareMode ? 'Add to compare' : 'Select window'}
                    >
                        {(compareMode ? isCompareSelected : win.isSelected)
                            ? <CheckSquare size={11} className="text-blue-400" />
                            : <Square size={11} />}
                    </button>

                    {/* Method selector */}
                    <div className="relative flex-shrink-0">
                        <button
                            className={`btn btn-ghost text-[10px] font-bold px-1.5 py-0.5 border ${METHOD_COLOR[win.method] || 'method-get'}`}
                            onClick={(e) => { e.stopPropagation(); setShowMethodMenu(!showMethodMenu); }}
                        >
                            {win.method} <ChevronDown size={8} />
                        </button>
                        {showMethodMenu && (
                            <div className="absolute top-full left-0 mt-0.5 bg-[#1a1a1a] border border-[#333] rounded z-50 shadow-xl min-w-[80px]"
                                onMouseLeave={() => setShowMethodMenu(false)}>
                                {METHODS.map((m) => (
                                    <button
                                        key={m}
                                        className={`w-full text-left px-2 py-1 text-[11px] font-bold hover:bg-[#252525] ${METHOD_COLOR[m]}`}
                                        onClick={(e) => { e.stopPropagation(); updateWindow(win.id, { method: m }); setShowMethodMenu(false); }}
                                    >
                                        {m}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* URL input */}
                    <input
                        className="input-base flex-1 min-w-0 font-mono text-[11px]"
                        placeholder="https://api.example.com/endpoint"
                        value={win.url}
                        onChange={(e) => updateWindow(win.id, { url: e.target.value })}
                        onMouseDown={(e) => e.stopPropagation()}
                    />

                    {/* Run button */}
                    <button
                        className="btn btn-success flex-shrink-0 text-[10px]"
                        onClick={(e) => { e.stopPropagation(); handleRun(); }}
                        disabled={win.isLoading || !win.url}
                        title="Run (Ctrl+Enter)"
                    >
                        {win.isLoading ? <div className="spinner" /> : <Play size={10} />}
                        <span>{win.isLoading ? 'Running' : 'Send'}</span>
                    </button>

                    {/* Loop run */}
                    <div className="relative flex-shrink-0">
                        <button
                            className="btn-icon tooltip" data-tip="Loop run"
                            onClick={(e) => { e.stopPropagation(); setShowLoopMenu(!showLoopMenu); }}
                        >
                            <RotateCcw size={10} />
                        </button>
                        {showLoopMenu && (
                            <div className="absolute top-full right-0 mt-0.5 bg-[#1a1a1a] border border-[#333] rounded z-50 shadow-xl p-2 min-w-[160px]"
                                onMouseLeave={() => setShowLoopMenu(false)}>
                                <div className="text-[10px] text-[#666] mb-1">Loop Request</div>
                                <div className="flex items-center gap-1 mb-1">
                                    <span className="text-[10px] text-[#888] w-12">Times:</span>
                                    <input type="number" min="1" max="100" value={loopCount}
                                        className="input-base w-14 text-center text-[10px]"
                                        onChange={(e) => setLoopCount(parseInt(e.target.value) || 1)}
                                        onMouseDown={(e) => e.stopPropagation()} />
                                </div>
                                <div className="flex items-center gap-1 mb-2">
                                    <span className="text-[10px] text-[#888] w-12">Delay ms:</span>
                                    <input type="number" min="0" max="10000" value={loopDelay}
                                        className="input-base w-14 text-center text-[10px]"
                                        onChange={(e) => setLoopDelay(parseInt(e.target.value) || 0)}
                                        onMouseDown={(e) => e.stopPropagation()} />
                                </div>
                                <button className="btn btn-primary w-full text-[10px]" onClick={handleLoopRun}>
                                    Run {loopCount}x
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Name (editable) */}
                    <input
                        ref={nameRef}
                        className="text-[10px] text-[#666] bg-transparent border-none outline-none cursor-text hover:text-[#aaa] w-28 truncate text-right"
                        value={win.name}
                        onChange={(e) => updateWindow(win.id, { name: e.target.value })}
                        onMouseDown={(e) => e.stopPropagation()}
                        title="Request name"
                    />

                    {/* Actions */}
                    <button className="btn-icon tooltip" data-tip="Copy curl" onClick={(e) => { e.stopPropagation(); handleCopyCurl(); }}>
                        <Clipboard size={10} />
                    </button>
                    <button className="btn-icon tooltip" data-tip="Duplicate (Ctrl+D)" onClick={(e) => { e.stopPropagation(); duplicateWindow(win.id); }}>
                        <Copy size={10} />
                    </button>
                    <button className="btn-icon tooltip btn-danger" data-tip="Close" onClick={(e) => { e.stopPropagation(); removeWindow(win.id); }}>
                        <X size={10} />
                    </button>
                </div>

                {/* ── Tab Bar ─────────────────────────────────────────────────── */}
                <div className="tab-bar">
                    {TABS.map((tab) => (
                        <button
                            key={tab}
                            className={`tab-btn ${win.activeTab === tab ? 'active' : ''}`}
                            onClick={() => updateWindow(win.id, { activeTab: tab })}
                        >
                            {tab === 'response' && win.response ? (
                                <span className="flex items-center gap-1">
                                    Response
                                    <span className={`text-[9px] font-mono font-bold ${statusClass(win.response?.status)}`}>
                                        {win.response?.status || (win.response?.error ? 'ERR' : '')}
                                    </span>
                                </span>
                            ) : (
                                tab.charAt(0).toUpperCase() + tab.slice(1)
                            )}
                        </button>
                    ))}
                </div>

                {/* ── Tab Content ──────────────────────────────────────────────── */}
                <div className="flex-1 overflow-hidden flex flex-col min-h-0">
                    {win.activeTab === 'params' && <ParamsTab win={win} />}
                    {win.activeTab === 'headers' && <HeadersTab win={win} />}
                    {win.activeTab === 'body' && <BodyTab win={win} />}
                    {win.activeTab === 'auth' && <AuthTab win={win} />}
                    {win.activeTab === 'raw' && <RawRequestTab win={win} />}
                    {win.activeTab === 'response' && (
                        <ResponseTab win={win} onCopyResponse={handleCopyResponse} />
                    )}
                </div>
            </div>
        </Rnd>
    );
}
