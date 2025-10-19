import { type AssetType } from './AssetLoader';

// Removed CDN fallback. We will only resolve from local data via IPC.

function isElectron(): boolean {
    return typeof window !== 'undefined' && !!(window as any).ipcRenderer;
}

async function headExists(url: string): Promise<boolean> {
    try {
        const res = await fetch(url, { method: 'HEAD', cache: 'no-store' as RequestCache });
        if (res.ok) return true;
        // Some servers may not support HEAD; fallback to GET with no-store and ignore body
        const getRes = await fetch(url, { method: 'GET', cache: 'no-store' as RequestCache });
        return getRes.ok;
    } catch {
        return false;
    }
}

export async function checkDataFolderExistsRenderer(probe?: { type: AssetType; filename: string }): Promise<boolean> {
    if (isElectron()) {
        try {
            const res = await (window as any).ipcRenderer.invoke('check-data-folder-exists');
            return Boolean(res?.success && res.exists);
        } catch {
            return false;
        }
    }
    // Web: require a probe file to check existence reliably
    if (!probe?.filename) return false;
    const name = probe.filename.split('/').pop() || probe.filename;
    const candidate = `/data/${probe.type}/${name}`;
    return await headExists(candidate);
}

export async function resolveAssetUrl(type: AssetType, filename: string): Promise<string> {
    const name = filename.split('/').pop() || filename;
    if (!isElectron()) {
        // Web: prefer external /data if available per-file, else fall back to internal assets
        const dataUrl = `/data/${type}/${name}`;
        const exists = await headExists(dataUrl);
        if (exists) return dataUrl;
        const internalPath = `./assets/${type}/${name}`;
        return internalPath;
    }
    try {
        // Prefer checking existence first; if missing, use internal bundled asset
        const check = await (window as any).ipcRenderer.invoke('check-asset-exists', { type, filename: name });
        if (check?.success && check.exists && check.path) {
            const norm = String(check.path).replace(/\\/g, '/');
            let url = norm;
            if (/^file:/i.test(norm)) url = norm;
            else if (/^[a-zA-Z]:\//.test(norm)) url = `file:///${norm}`;
            else if (norm.startsWith('/')) url = `file://${norm}`;
            else url = `file://${norm}`;
            console.debug('[assetUrl] resolved (data)', type, name, '=>', url);
            return url;
        }

        // Missing in external data → fallback to internal assets bundled into dist/assets
        const internalPath = `./assets/${type}/${name}`;
        console.warn('[assetUrl] missing in data, using internal asset:', internalPath);
        return internalPath;
    } catch (e) {
        console.error('[assetUrl] ipc error', type, name, e);
        // If IPC fails, still attempt internal asset fallback so app remains functional
        const internalPath = `./assets/${type}/${name}`;
        console.warn('[assetUrl] IPC failed, using internal asset:', internalPath);
        return internalPath;
    }
}


