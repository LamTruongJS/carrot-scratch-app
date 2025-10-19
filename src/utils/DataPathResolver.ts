import path from 'path';

export type AssetType = 'images' | 'videos' | 'sounds';

interface DataConfig {
    folderName?: string;
    envVar?: string; // name of env var to read path from
    subDirs?: Partial<Record<AssetType, string>>;
}

/**
 * Resolves external data directory for production builds, while supporting
 * development fallback to the project `public` folder.
 *
 * Strategy (in order):
 * - Explicit env var (DATA_DIR or configured envVar)
 * - process.cwd()/data
 * - Electron app.getPath('userData')/data
 * - Parent directory of app (useful for portable installs)
 *
 * Throws on getBasePath() when not resolvable in production. In dev, falls back to public.
 */
export class DataPathResolver {
    private static instance: DataPathResolver | null = null;

    private readonly config: Required<DataConfig>;
    private resolvedBasePath: string | null = null;
    private readonly isDev: boolean;

    private constructor(config?: DataConfig) {
        this.config = {
            folderName: 'data',
            envVar: 'DATA_DIR',
            subDirs: {
                images: 'images',
                videos: 'videos',
                sounds: 'sounds',
            },
            ...(config || {}),
        } as Required<DataConfig>;

        // Vite/Electron convention envs
        const nodeEnv = (typeof process !== 'undefined' ? process.env.NODE_ENV : undefined) || '';
        const viteDev = (typeof process !== 'undefined' ? process.env.VITE_DEV_SERVER_URL : undefined) || '';
        this.isDev = nodeEnv === 'development' || Boolean(viteDev);
    }

    static getInstance(config?: DataConfig): DataPathResolver {
        if (!DataPathResolver.instance) {
            DataPathResolver.instance = new DataPathResolver(config);
        }
        return DataPathResolver.instance;
    }

    /**
     * Initialize and cache the resolved base path. Safe to call multiple times.
     */
    initialize(baseHint?: string): void {
        if (this.resolvedBasePath) return;

        const candidates: Array<string | null | undefined> = [];

        // 1) Env var override
        const envVarName = this.config.envVar || 'DATA_DIR';
        candidates.push(process.env[envVarName]);

        // 2) Explicit hint
        if (baseHint) candidates.push(baseHint);

        // 3) CWD/data
        candidates.push(path.join(process.cwd(), this.config.folderName));

        // 4) Electron userData/data (only available in main; guard for renderer)
        try {
            // Dynamically require to avoid bundling electron in renderer
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const electron = require?.('electron');
            const app = electron?.app;
            if (app && typeof app.getPath === 'function') {
                const userData = app.getPath('userData');
                candidates.push(path.join(userData, this.config.folderName));
            }
        } catch {
            // ignore if not available
        }

        // 5) Parent folder of the executable/app (for packaged apps)
        const root = (process as any).resourcesPath
            ? path.dirname((process as any).resourcesPath)
            : process.cwd();
        candidates.push(path.join(root, this.config.folderName));

        // 5.1) Inside resources folder (for packaged apps with data folder)
        if ((process as any).resourcesPath) {
            candidates.push(path.join((process as any).resourcesPath, this.config.folderName));
        }

        // 5.2) Check app.asar.unpacked folder (for electron-builder with extraResources)
        if ((process as any).resourcesPath) {
            const asarUnpacked = path.join((process as any).resourcesPath, 'app.asar.unpacked', this.config.folderName);
            candidates.push(asarUnpacked);
        }

        // 6) Same directory as executable (for portable apps)
        candidates.push(path.join(process.cwd(), this.config.folderName));

        // 7) Check if we're in a packaged app and look for data in the app directory
        if (process.env.NODE_ENV === 'production' && (process as any).resourcesPath) {
            const appDir = path.dirname((process as any).resourcesPath);
            candidates.push(path.join(appDir, this.config.folderName));
        }

        // First existing directory wins. Do not fs.stat here to avoid adding fs in renderer.
        // We accept non-existent here and validate lazily on access, except in prod where we throw.
        this.resolvedBasePath = candidates.find(Boolean) as string | null;

        // Debug logging for troubleshooting
        console.log('[DataPathResolver] Path resolution candidates:', candidates);
        console.log('[DataPathResolver] Resolved base path:', this.resolvedBasePath);

        if (!this.resolvedBasePath && !this.isDev) {
            throw new Error('Data directory not found. Set DATA_DIR or provide data folder.');
        }
    }

    /**
     * Returns base path. In development, falls back to public folder if not resolved.
     */
    getBasePath(): string {
        if (!this.resolvedBasePath) {
            this.initialize();
        }

        if (this.resolvedBasePath) return this.resolvedBasePath;

        // Dev fallback to Vite public
        if (this.isDev) {
            const publicDir = process.env.VITE_PUBLIC || path.join(process.cwd(), 'public');
            return publicDir;
        }

        throw new Error('Data directory not resolved');
    }

    getAssetPath(type: AssetType, filename: string): string {
        if (!filename) throw new Error('Filename is required');
        const base = this.getBasePath();
        const sub = this.config.subDirs[type] || type;
        return path.join(base, sub, filename);
    }
}

export default DataPathResolver;


