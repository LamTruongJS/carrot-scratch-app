import path from 'path';

export type AssetType = 'images' | 'videos' | 'sounds';

export interface AssetLoadResult {
    success: boolean;
    path?: string;
    error?: string;
}

type CacheMap = Map<string, string>;

function toFileUrl(filePath: string): string {
    if (!filePath) return '';
    const resolved = path.resolve(filePath).replace(/\\/g, '/');
    if (resolved.startsWith('file://')) return resolved;
    return `file://${resolved}`;
}

async function invokeIpc<T = any>(channel: string, ...args: any[]): Promise<T> {
    try {
        if (typeof window !== 'undefined' && window.ipcRenderer?.invoke) {
            return await window.ipcRenderer.invoke(channel, ...args);
        }
    } catch (e) {
        // ignore
    }
    // Fallback for dev running in browser without electron
    throw new Error('IPC not available');
}

export class AssetLoader {
    private static instance: AssetLoader | null = null;
    private cache: Record<AssetType, CacheMap> = {
        images: new Map<string, string>(),
        videos: new Map<string, string>(),
        sounds: new Map<string, string>(),
    };

    static getInstance(): AssetLoader {
        if (!AssetLoader.instance) AssetLoader.instance = new AssetLoader();
        return AssetLoader.instance;
    }

    async getAssetUrl(type: AssetType, filename: string): Promise<AssetLoadResult> {
        const cache = this.cache[type];
        if (cache.has(filename)) {
            return { success: true, path: cache.get(filename) } as AssetLoadResult;
        }

        try {
            const result = await invokeIpc<AssetLoadResult>('get-asset-path', { type, filename });
            if (result?.success && result.path) {
                const url = result.path.startsWith('http') ? result.path : toFileUrl(result.path);
                cache.set(filename, url);
                return { success: true, path: url };
            }
            return { success: false, error: result?.error || 'Unknown error' };
        } catch (error: any) {
            return { success: false, error: error?.message || 'IPC error' };
        }
    }

    async loadImage(filename: string): Promise<AssetLoadResult> {
        return this.getAssetUrl('images', filename);
    }

    async loadVideo(filename: string): Promise<AssetLoadResult> {
        return this.getAssetUrl('videos', filename);
    }

    async loadSound(filename: string): Promise<AssetLoadResult> {
        return this.getAssetUrl('sounds', filename);
    }
}

export default AssetLoader;


