/**
 * AuthTab.jsx — Authentication configuration
 * Supports: None, Bearer Token, Basic Auth, API Key
 */

import React from 'react';
import useStore from '../../store/useStore';
import { Eye, EyeOff } from 'lucide-react';

const AUTH_TYPES = [
    { value: 'none', label: 'None' },
    { value: 'bearer', label: 'Bearer Token' },
    { value: 'basic', label: 'Basic Auth' },
    { value: 'apikey', label: 'API Key' },
];

export default function AuthTab({ win }) {
    const updateWindow = useStore((s) => s.updateWindow);
    const [showPass, setShowPass] = React.useState(false);

    return (
        <div className="flex-1 overflow-auto p-3">
            {/* Auth type selector */}
            <div className="mb-3">
                <label className="text-[10px] text-[#555] uppercase tracking-wider block mb-1">Auth Type</label>
                <div className="flex gap-1">
                    {AUTH_TYPES.map((t) => (
                        <button
                            key={t.value}
                            className={`px-2 py-1 rounded text-[10px] font-medium border transition-colors ${win.authType === t.value
                                    ? 'bg-blue-600 border-blue-500 text-white'
                                    : 'bg-transparent border-[#333] text-[#666] hover:text-[#aaa] hover:border-[#444]'
                                }`}
                            onClick={() => updateWindow(win.id, { authType: t.value })}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* None */}
            {win.authType === 'none' && (
                <div className="text-[11px] text-[#444] py-4 text-center">No authentication configured</div>
            )}

            {/* Bearer Token */}
            {win.authType === 'bearer' && (
                <div>
                    <label className="text-[10px] text-[#555] block mb-1">Token</label>
                    <input
                        className="input-base w-full font-mono text-[11px]"
                        placeholder="eyJhbGciOiJIUzI1NiIs..."
                        value={win.authBearer}
                        onChange={(e) => updateWindow(win.id, { authBearer: e.target.value })}
                    />
                    <div className="text-[10px] text-[#444] mt-1">
                        Sends: <span className="font-mono text-[#666]">Authorization: Bearer &lt;token&gt;</span>
                    </div>
                </div>
            )}

            {/* Basic Auth */}
            {win.authType === 'basic' && (
                <div className="flex flex-col gap-2">
                    <div>
                        <label className="text-[10px] text-[#555] block mb-1">Username</label>
                        <input
                            className="input-base w-full font-mono text-[11px]"
                            placeholder="username"
                            value={win.authBasicUser}
                            onChange={(e) => updateWindow(win.id, { authBasicUser: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="text-[10px] text-[#555] block mb-1">Password</label>
                        <div className="relative">
                            <input
                                className="input-base w-full font-mono text-[11px] pr-6"
                                type={showPass ? 'text' : 'password'}
                                placeholder="password"
                                value={win.authBasicPass}
                                onChange={(e) => updateWindow(win.id, { authBasicPass: e.target.value })}
                            />
                            <button
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#555] hover:text-[#aaa]"
                                onClick={() => setShowPass(!showPass)}
                            >
                                {showPass ? <EyeOff size={10} /> : <Eye size={10} />}
                            </button>
                        </div>
                    </div>
                    {win.authBasicUser && (
                        <div className="text-[10px] text-[#444] font-mono">
                            Encoded: <span className="text-[#666]">Basic {btoa(`${win.authBasicUser}:${win.authBasicPass}`)}</span>
                        </div>
                    )}
                </div>
            )}

            {/* API Key */}
            {win.authType === 'apikey' && (
                <div className="flex flex-col gap-2">
                    <div>
                        <label className="text-[10px] text-[#555] block mb-1">Key Name</label>
                        <input
                            className="input-base w-full font-mono text-[11px]"
                            placeholder="X-API-Key"
                            value={win.authApiKeyKey}
                            onChange={(e) => updateWindow(win.id, { authApiKeyKey: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="text-[10px] text-[#555] block mb-1">Value</label>
                        <input
                            className="input-base w-full font-mono text-[11px]"
                            placeholder="your-api-key-here"
                            value={win.authApiKeyValue}
                            onChange={(e) => updateWindow(win.id, { authApiKeyValue: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="text-[10px] text-[#555] block mb-1">Send as</label>
                        <div className="flex gap-1">
                            {['header', 'query'].map((loc) => (
                                <button
                                    key={loc}
                                    className={`px-2 py-0.5 rounded text-[10px] border ${win.authApiKeyIn === loc
                                            ? 'bg-blue-600 border-blue-500 text-white'
                                            : 'bg-transparent border-[#333] text-[#666] hover:text-[#aaa]'
                                        }`}
                                    onClick={() => updateWindow(win.id, { authApiKeyIn: loc })}
                                >
                                    {loc === 'header' ? 'Header' : 'Query Param'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
