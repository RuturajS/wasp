/**
 * SettingsModal.jsx — Application settings
 */

import React from 'react';
import useStore from '../store/useStore';
import { X, Save } from 'lucide-react';

export default function SettingsModal() {
    const { settings, updateSettings, setShowSettings } = useStore();

    return (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
            <div className="modal-box w-[400px]" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4 border-b border-[#2a2a2a] pb-2">
                    <h2 className="text-sm font-semibold">Settings</h2>
                    <button onClick={() => setShowSettings(false)}><X size={14} /></button>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <label className="text-[11px] text-[#aaa]">Request Timeout (ms)</label>
                        <input
                            type="number"
                            className="input-base w-20 text-right"
                            value={settings.timeout}
                            onChange={(e) => updateSettings({ timeout: parseInt(e.target.value) || 0 })}
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <label className="text-[11px] text-[#aaa]">Font Size (px)</label>
                        <input
                            type="number"
                            className="input-base w-20 text-right"
                            value={settings.fontSize}
                            onChange={(e) => updateSettings({ fontSize: parseInt(e.target.value) || 12 })}
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <label className="text-[11px] text-[#aaa]">Use Local Proxy (CORS Bypass)</label>
                        <input
                            type="checkbox"
                            className="w-4 h-4 accent-blue-500"
                            checked={settings.proxyMode}
                            onChange={(e) => updateSettings({ proxyMode: e.target.checked })}
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <label className="text-[11px] text-[#aaa]">Auto-Format Adjust JSON</label>
                        <input
                            type="checkbox"
                            className="w-4 h-4 accent-blue-500"
                            checked={settings.autoPrettyJson}
                            onChange={(e) => updateSettings({ autoPrettyJson: e.target.checked })}
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <label className="text-[11px] text-[#aaa]">Enable Animations</label>
                        <input
                            type="checkbox"
                            className="w-4 h-4 accent-blue-500"
                            checked={settings.animations}
                            onChange={(e) => updateSettings({ animations: e.target.checked })}
                        />
                    </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#2a2a2a] flex justify-end">
                    <button className="btn btn-primary" onClick={() => setShowSettings(false)}>
                        <Save size={11} /> Done
                    </button>
                </div>
            </div>
        </div>
    );
}
