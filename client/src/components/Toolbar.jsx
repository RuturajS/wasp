/**
 * Toolbar.jsx — Top toolbar with all global actions
 */

import React, { useCallback } from 'react';
import useStore from '../store/useStore';
import { runBatch } from '../utils/requestRunner';
import {
    Plus, Download, Upload, Play, Zap, GitCompare, Save, FolderOpen,
    Trash2, Settings, Clock, Terminal, X
} from 'lucide-react';

export default function Toolbar() {
    const {
        windows, settings, addWindow, clearAllWindows, compareMode, compareWindowIds,
        setShowSettings, setShowHistory, setShowCurlImport, setShowWorkspaceExport,
        toggleCompareMode, openCompareView, setLoading, setResponse, addHistory,
        setPerformanceData, exportWorkspace, importWorkspace,
    } = useStore();

    // ── Run All ──────────────────────────────────────────────────────────────
    const handleRunAll = useCallback(async () => {
        const toRun = windows.filter((w) => w.url && !w.isLoading);
        if (!toRun.length) return;

        toRun.forEach((w) => setLoading(w.id, true));

        try {
            const results = await runBatch(toRun, settings);
            const perf = [];

            results.forEach((resp) => {
                const win = toRun.find((w) => w.id === resp.id);
                if (!win) return;
                setResponse(win.id, resp);
                addHistory({ method: win.method, url: win.url, status: resp.status, responseTime: resp.responseTime });
                if (resp.responseTime != null) perf.push({ id: win.id, name: win.name, time: resp.responseTime });
            });

            if (perf.length) {
                const times = perf.map((p) => p.time);
                const fastest = perf.find((p) => p.time === Math.min(...times));
                const slowest = perf.find((p) => p.time === Math.max(...times));
                const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
                setPerformanceData({ fastest, slowest, avg, items: perf, maxTime: Math.max(...times) });
            }
        } catch (err) {
            toRun.forEach((w) => setResponse(w.id, { error: err.message }));
        }
    }, [windows, settings]);

    // ── Run Selected ────────────────────────────────────────────────────────
    const handleRunSelected = useCallback(async () => {
        const selected = windows.filter((w) => w.isSelected && w.url && !w.isLoading);
        if (!selected.length) return;
        selected.forEach((w) => setLoading(w.id, true));
        try {
            const results = await runBatch(selected, settings);
            results.forEach((resp) => {
                const win = selected.find((w) => w.id === resp.id);
                if (win) { setResponse(win.id, resp); addHistory({ method: win.method, url: win.url, status: resp.status, responseTime: resp.responseTime }); }
            });
        } catch (err) {
            selected.forEach((w) => setResponse(w.id, { error: err.message }));
        }
    }, [windows, settings]);

    // ── Compare ─────────────────────────────────────────────────────────────
    const handleCompare = () => {
        if (compareWindowIds.length >= 2) {
            openCompareView();
        } else {
            toggleCompareMode();
        }
    };

    // ── Save/Load Workspace ──────────────────────────────────────────────────
    const handleSave = () => {
        const json = exportWorkspace();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `workspace-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleLoad = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => importWorkspace(ev.target.result);
            reader.readAsText(file);
        };
        input.click();
    };

    const selectedCount = windows.filter((w) => w.isSelected).length;
    const runningCount = windows.filter((w) => w.isLoading).length;

    return (
        <div className="flex items-center gap-1 px-3 py-1.5 border-b border-[#2a2a2a] bg-[#0d0d0d] flex-shrink-0 overflow-x-auto">
            {/* Brand */}
            <div className="flex items-center gap-1.5 mr-3 flex-shrink-0">
                <div className="w-5 h-5 rounded bg-blue-600 flex items-center justify-center">
                    <Zap size={11} className="text-white" />
                </div>
                <span className="text-[12px] font-semibold text-white/80 tracking-tight">api-repeater</span>
            </div>

            <div className="h-4 w-px bg-[#2a2a2a] mx-1 flex-shrink-0" />

            {/* New Request */}
            <button
                className="btn btn-ghost tooltip"
                data-tip="New Request"
                onClick={() => addWindow()}
            >
                <Plus size={11} /> <span>New</span>
            </button>

            {/* Import Curl */}
            <button
                className="btn btn-ghost tooltip"
                data-tip="Import curl command"
                onClick={() => setShowCurlImport(true)}
            >
                <Terminal size={11} /> <span>Import Curl</span>
            </button>

            <div className="h-4 w-px bg-[#2a2a2a] mx-1 flex-shrink-0" />

            {/* Run Selected */}
            <button
                className="btn btn-ghost tooltip"
                data-tip={`Run ${selectedCount} selected`}
                onClick={handleRunSelected}
                disabled={selectedCount === 0}
                style={{ opacity: selectedCount === 0 ? 0.4 : 1 }}
            >
                <Play size={11} className="text-yellow-400" />
                <span>Run Selected {selectedCount > 0 ? `(${selectedCount})` : ''}</span>
            </button>

            {/* Run All */}
            <button
                className="btn btn-success tooltip"
                data-tip="Run all requests simultaneously"
                onClick={handleRunAll}
                disabled={runningCount > 0}
            >
                {runningCount > 0
                    ? <><div className="spinner" /><span>Running...</span></>
                    : <><Zap size={11} /><span>Run All</span></>
                }
            </button>

            <div className="h-4 w-px bg-[#2a2a2a] mx-1 flex-shrink-0" />

            {/* Compare */}
            <button
                className={`btn tooltip ${compareMode ? 'btn-primary' : 'btn-ghost'}`}
                data-tip={compareMode
                    ? compareWindowIds.length >= 2 ? 'Open compare view' : `Select ${2 - compareWindowIds.length} more windows`
                    : 'Compare mode — select windows to compare'}
                onClick={handleCompare}
            >
                <GitCompare size={11} />
                <span>
                    {compareMode
                        ? compareWindowIds.length >= 2 ? `Compare (${compareWindowIds.length})` : `Select (${compareWindowIds.length}/2)`
                        : 'Compare'}
                </span>
            </button>

            {compareMode && (
                <button className="btn-icon tooltip" data-tip="Exit compare mode" onClick={toggleCompareMode}>
                    <X size={10} />
                </button>
            )}

            <div className="h-4 w-px bg-[#2a2a2a] mx-1 flex-shrink-0" />

            {/* Save */}
            <button className="btn btn-ghost tooltip" data-tip="Save workspace as JSON" onClick={handleSave}>
                <Save size={11} /> <span>Save</span>
            </button>

            {/* Load */}
            <button className="btn btn-ghost tooltip" data-tip="Load workspace from JSON" onClick={handleLoad}>
                <FolderOpen size={11} /> <span>Load</span>
            </button>

            <div className="h-4 w-px bg-[#2a2a2a] mx-1 flex-shrink-0" />

            {/* Clear All */}
            <button
                className="btn btn-danger tooltip"
                data-tip="Clear all windows"
                onClick={() => { if (confirm('Clear all windows?')) clearAllWindows(); }}
            >
                <Trash2 size={11} /> <span>Clear All</span>
            </button>

            {/* Spacer */}
            <div className="flex-1" />

            {/* History */}
            <button className="btn btn-ghost tooltip" data-tip="Request history" onClick={() => setShowHistory(true)}>
                <Clock size={11} /> <span>History</span>
            </button>

            {/* Settings */}
            <button className="btn btn-ghost tooltip" data-tip="Settings" onClick={() => setShowSettings(true)}>
                <Settings size={11} />
            </button>
        </div>
    );
}
