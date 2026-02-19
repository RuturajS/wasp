/**
 * App.jsx — Main application layout
 */

import React from 'react';
import useStore from './store/useStore';
import Toolbar from './components/Toolbar';
import PerformanceBar from './components/PerformanceBar';
import RequestWindow from './windows/RequestWindow';
import CompareView from './components/CompareView';
import SettingsModal from './components/SettingsModal';
import CurlImportModal from './components/CurlImportModal';
import HistoryPanel from './components/HistoryPanel';
import { Plus } from 'lucide-react';

export default function App() {
    const {
        windows, showSettings, showCurlImport, showHistory, showCompare,
        addWindow
    } = useStore();

    return (
        <div className="flex flex-col h-screen w-screen bg-[#0d0d0d] text-white overflow-hidden">
            <Toolbar />
            <PerformanceBar />

            <div className="relative flex-1 bg-[#0d0d0d] overflow-hidden select-none">

                {/* Background grid/pattern (optional) */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:20px_20px] opacity-20 pointer-events-none" />

                {/* Empty State */}
                {windows.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="text-center text-[#2a2a2a]">
                            <div className="text-4xl font-bold mb-2">api-repeater-lite</div>
                            <p className="text-sm">No active windows. Click "New" to start.</p>
                            <button
                                className="mt-4 px-4 py-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded hover:bg-[#222] pointer-events-auto flex items-center gap-2 mx-auto"
                                onClick={() => addWindow()}
                            >
                                <Plus size={16} /> New Request
                            </button>
                        </div>
                    </div>
                )}

                {/* Windows Layer */}
                {windows.map((win) => (
                    <RequestWindow key={win.id} window={win} />
                ))}

                {/* Overlays */}
                {showCompare && <CompareView />}
                {showSettings && <SettingsModal />}
                {showCurlImport && <CurlImportModal />}
                {showHistory && <HistoryPanel />}

                <div className="absolute bottom-1 right-2 text-[9px] text-[#333] pointer-events-none">
                    by Ruturaj Sharbidre
                </div>

            </div>
        </div>
    );
}
