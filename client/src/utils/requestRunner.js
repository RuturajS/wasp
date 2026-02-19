/**
 * requestRunner.js — HTTP request execution via local proxy
 */

import axios from 'axios';

const PROXY_URL = '/api/proxy';

/**
 * Build the request payload from a window object
 */
export function buildRequestPayload(win, settings) {
    const { method, url, params, headers, bodyType, bodyJson, bodyRaw, bodyForm, bodyUrlEncoded,
        graphqlQuery, graphqlVariables, authType, authBearer, authBasicUser, authBasicPass,
        authApiKeyKey, authApiKeyValue, authApiKeyIn } = win;

    // Active params
    const paramsObj = {};
    params.filter((p) => p.enabled && p.key).forEach((p) => { paramsObj[p.key] = p.value; });

    // Active headers
    const headersObj = {};
    headers.filter((h) => h.enabled && h.key).forEach((h) => { headersObj[h.key] = h.value; });

    // Auth headers
    if (authType === 'bearer' && authBearer) {
        headersObj['Authorization'] = `Bearer ${authBearer}`;
    } else if (authType === 'basic' && authBasicUser) {
        headersObj['Authorization'] = `Basic ${btoa(`${authBasicUser}:${authBasicPass}`)}`;
    } else if (authType === 'apikey' && authApiKeyKey && authApiKeyValue) {
        if (authApiKeyIn === 'header') headersObj[authApiKeyKey] = authApiKeyValue;
        else paramsObj[authApiKeyKey] = authApiKeyValue;
    }

    // Body
    let body = undefined;
    if (!['GET', 'HEAD'].includes(method.toUpperCase())) {
        if (bodyType === 'json') {
            body = bodyJson || undefined;
            headersObj['Content-Type'] = 'application/json';
        } else if (bodyType === 'raw') {
            body = bodyRaw || undefined;
        } else if (bodyType === 'urlencoded') {
            const parts = bodyUrlEncoded
                .filter((r) => r.enabled && r.key)
                .map((r) => `${encodeURIComponent(r.key)}=${encodeURIComponent(r.value)}`);
            body = parts.join('&');
            headersObj['Content-Type'] = 'application/x-www-form-urlencoded';
        } else if (bodyType === 'form') {
            // For form-data we send as JSON descriptor (proxy handles it)
            const formObj = {};
            bodyForm.filter((r) => r.enabled && r.key).forEach((r) => { formObj[r.key] = r.value; });
            body = JSON.stringify(formObj);
            headersObj['Content-Type'] = 'multipart/form-data';
        } else if (bodyType === 'graphql') {
            body = JSON.stringify({ query: graphqlQuery, variables: graphqlVariables ? JSON.parse(graphqlVariables) : {} });
            headersObj['Content-Type'] = 'application/json';
        }
    }

    return {
        url,
        method,
        headers: headersObj,
        params: paramsObj,
        body,
        timeout: settings?.timeout || 30000,
    };
}

/**
 * Run a single request through the local proxy
 */
export async function runRequest(win, settings) {
    if (!win.url) throw new Error('URL is required');

    const payload = buildRequestPayload(win, settings);
    const resp = await axios.post(PROXY_URL, payload);
    return resp.data;
}

/**
 * Run multiple requests simultaneously
 */
export async function runBatch(windowsArr, settings) {
    const requests = windowsArr
        .filter((w) => w.url)
        .map((w) => ({ id: w.id, ...buildRequestPayload(w, settings) }));

    if (!requests.length) return [];

    const resp = await axios.post('/api/proxy/batch', { requests });
    return resp.data;
}

/**
 * Generate curl command from a window
 */
export function toCurl(win) {
    const { method, url, headers, bodyType, bodyJson, bodyRaw, params } = win;

    let urlFull = url;
    const activeParams = params.filter((p) => p.enabled && p.key);
    if (activeParams.length) {
        try {
            const u = new URL(url);
            activeParams.forEach((p) => u.searchParams.set(p.key, p.value));
            urlFull = u.toString();
        } catch { }
    }

    let cmd = `curl -X ${method} '${urlFull}'`;

    headers.filter((h) => h.enabled && h.key).forEach((h) => {
        cmd += ` \\\n  -H '${h.key}: ${h.value}'`;
    });

    if (!['GET', 'HEAD'].includes(method.toUpperCase())) {
        const body = bodyType === 'json' ? bodyJson : bodyRaw;
        if (body) cmd += ` \\\n  -d '${body.replace(/'/g, "\\'")}'`;
    }

    return cmd;
}

/**
 * Format bytes to human-readable size
 */
export function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Get status code CSS class
 */
export function statusClass(code) {
    if (!code) return 'status-err';
    if (code >= 200 && code < 300) return 'status-2xx';
    if (code >= 300 && code < 400) return 'status-3xx';
    if (code >= 400 && code < 500) return 'status-4xx';
    return 'status-5xx';
}
