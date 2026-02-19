/**
 * useStore.js — Central Zustand store for api-repeater-lite
 * Manages: windows, history, settings, workspace, comparison state
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { nanoid } from '../utils/nanoid';

// ─── Default request window template ─────────────────────────────────────────
const DEFAULT_WINDOW = (overrides = {}) => ({
    id: nanoid(),
    name: 'New Request',
    method: 'GET',
    url: '',
    params: [{ id: nanoid(), key: '', value: '', enabled: true }],
    headers: [{ id: nanoid(), key: 'Content-Type', value: 'application/json', enabled: true }],
    bodyType: 'json', // json | form | urlencoded | raw | graphql
    bodyJson: '',
    bodyRaw: '',
    bodyForm: [{ id: nanoid(), key: '', value: '', enabled: true }],
    bodyUrlEncoded: [{ id: nanoid(), key: '', value: '', enabled: true }],
    graphqlQuery: '',
    graphqlVariables: '',
    authType: 'none', // none | bearer | basic | apikey
    authBearer: '',
    authBasicUser: '',
    authBasicPass: '',
    authApiKeyKey: '',
    authApiKeyValue: '',
    authApiKeyIn: 'header', // header | query
    activeTab: 'params', // params | headers | body | auth | raw | response
    response: null,
    isLoading: false,
    error: null,
    // Layout
    x: 20 + Math.floor(Math.random() * 40),
    y: 20 + Math.floor(Math.random() * 40),
    width: 560,
    height: 600,
    isSelected: false,
    isMinimized: false,
    zIndex: 10,
    ...overrides,
});

// ─── Default settings ─────────────────────────────────────────────────────────
const DEFAULT_SETTINGS = {
    theme: 'dark',
    fontSize: 12,
    autoPrettyJson: true,
    timeout: 30000,
    proxyMode: true, // route through local backend
    maxResponseSize: 10, // MB
    animations: true,
};

// ─── Initial windows ──────────────────────────────────────────────────────────
const makeInitialWindows = () => [
    DEFAULT_WINDOW({ name: 'GET /users', method: 'GET', url: 'https://jsonplaceholder.typicode.com/users', x: 20, y: 60 }),
    DEFAULT_WINDOW({ name: 'GET /posts', method: 'GET', url: 'https://jsonplaceholder.typicode.com/posts', x: 600, y: 60 }),
    DEFAULT_WINDOW({ name: 'POST /posts', method: 'POST', url: 'https://jsonplaceholder.typicode.com/posts', x: 20, y: 380, bodyJson: '{\n  "title": "Test",\n  "body": "Hello",\n  "userId": 1\n}', activeTab: 'body' }),
    DEFAULT_WINDOW({ name: 'New Request', method: 'GET', url: '', x: 600, y: 380 }),
];

// ─── Store ────────────────────────────────────────────────────────────────────
const useStore = create(
    persist(
        immer((set, get) => ({
            // ── State ──
            windows: makeInitialWindows(),
            history: [], // { id, timestamp, method, url, status, responseTime }
            settings: DEFAULT_SETTINGS,
            maxZIndex: 20,
            compareMode: false,
            compareWindowIds: [],
            showSettings: false,
            showHistory: false,
            showCurlImport: false,
            showCompare: false,
            showWorkspaceExport: false,
            performanceData: null, // { fastest, slowest, avg, items }

            // ── Window actions ──
            addWindow: (overrides) => set((s) => {
                const w = DEFAULT_WINDOW(overrides);
                w.zIndex = ++s.maxZIndex;
                s.windows.push(w);
            }),

            removeWindow: (id) => set((s) => {
                s.windows = s.windows.filter((w) => w.id !== id);
                s.compareWindowIds = s.compareWindowIds.filter((cid) => cid !== id);
            }),

            duplicateWindow: (id) => set((s) => {
                const src = s.windows.find((w) => w.id === id);
                if (!src) return;
                const dup = { ...JSON.parse(JSON.stringify(src)), id: nanoid(), x: src.x + 30, y: src.y + 30, name: src.name + ' (copy)', zIndex: ++s.maxZIndex };
                s.windows.push(dup);
            }),

            updateWindow: (id, patch) => set((s) => {
                const w = s.windows.find((w) => w.id === id);
                if (!w) return;
                Object.assign(w, patch);
            }),

            bringToFront: (id) => set((s) => {
                const w = s.windows.find((w) => w.id === id);
                if (!w) return;
                w.zIndex = ++s.maxZIndex;
            }),

            setWindowPos: (id, x, y) => set((s) => {
                const w = s.windows.find((w) => w.id === id);
                if (w) { w.x = x; w.y = y; }
            }),

            setWindowSize: (id, width, height) => set((s) => {
                const w = s.windows.find((w) => w.id === id);
                if (w) { w.width = width; w.height = height; }
            }),

            selectWindow: (id) => set((s) => {
                s.windows.forEach((w) => { w.isSelected = w.id === id; });
            }),

            toggleWindowSelection: (id) => set((s) => {
                const w = s.windows.find((w) => w.id === id);
                if (w) w.isSelected = !w.isSelected;
            }),

            clearSelection: () => set((s) => {
                s.windows.forEach((w) => { w.isSelected = false; });
            }),

            clearAllWindows: () => set((s) => {
                s.windows = [];
                s.compareWindowIds = [];
            }),

            // ── Request execution ──
            setLoading: (id, isLoading) => set((s) => {
                const w = s.windows.find((w) => w.id === id);
                if (w) { w.isLoading = isLoading; w.error = null; }
            }),

            setResponse: (id, response) => set((s) => {
                const w = s.windows.find((w) => w.id === id);
                if (!w) return;
                w.response = response;
                w.isLoading = false;
                w.activeTab = 'response';
                w.error = response?.error || null;
            }),

            // ── History ──
            addHistory: (entry) => set((s) => {
                s.history.unshift({ id: nanoid(), timestamp: Date.now(), ...entry });
                if (s.history.length > 200) s.history = s.history.slice(0, 200);
            }),

            clearHistory: () => set((s) => { s.history = []; }),

            // ── Compare mode ──
            toggleCompareMode: () => set((s) => {
                s.compareMode = !s.compareMode;
                if (!s.compareMode) s.compareWindowIds = [];
            }),

            toggleCompareWindow: (id) => set((s) => {
                const idx = s.compareWindowIds.indexOf(id);
                if (idx >= 0) {
                    s.compareWindowIds.splice(idx, 1);
                } else if (s.compareWindowIds.length < 4) {
                    s.compareWindowIds.push(id);
                }
            }),

            openCompareView: () => set((s) => { s.showCompare = true; }),
            closeCompareView: () => set((s) => { s.showCompare = false; }),

            // ── Panels ──
            setShowSettings: (v) => set((s) => { s.showSettings = v; }),
            setShowHistory: (v) => set((s) => { s.showHistory = v; }),
            setShowCurlImport: (v) => set((s) => { s.showCurlImport = v; }),
            setShowWorkspaceExport: (v) => set((s) => { s.showWorkspaceExport = v; }),

            // ── Settings ──
            updateSettings: (patch) => set((s) => { Object.assign(s.settings, patch); }),

            // ── Performance ──
            setPerformanceData: (data) => set((s) => { s.performanceData = data; }),

            // ── Workspace ──
            exportWorkspace: () => {
                const { windows, settings } = get();
                return JSON.stringify({ version: '1.0', windows, settings, exported: Date.now() }, null, 2);
            },

            importWorkspace: (jsonStr) => set((s) => {
                try {
                    const data = JSON.parse(jsonStr);
                    if (data.windows) s.windows = data.windows;
                    if (data.settings) Object.assign(s.settings, data.settings);
                } catch (e) {
                    console.error('Failed to import workspace:', e);
                }
            }),

            resetWorkspace: () => set((s) => {
                s.windows = makeInitialWindows();
                s.compareWindowIds = [];
                s.compareMode = false;
                s.performanceData = null;
            }),

            // ── KV helpers ──
            addKvRow: (windowId, field) => set((s) => {
                const w = s.windows.find((w) => w.id === windowId);
                if (w) w[field].push({ id: nanoid(), key: '', value: '', enabled: true });
            }),

            removeKvRow: (windowId, field, rowId) => set((s) => {
                const w = s.windows.find((w) => w.id === windowId);
                if (w) w[field] = w[field].filter((r) => r.id !== rowId);
            }),

            updateKvRow: (windowId, field, rowId, patch) => set((s) => {
                const w = s.windows.find((w) => w.id === windowId);
                if (!w) return;
                const row = w[field].find((r) => r.id === rowId);
                if (row) Object.assign(row, patch);
            }),
        })),
        {
            name: 'api-repeater-lite-state',
            partialize: (state) => ({
                windows: state.windows,
                history: state.history,
                settings: state.settings,
            }),
        }
    )
);

export default useStore;
