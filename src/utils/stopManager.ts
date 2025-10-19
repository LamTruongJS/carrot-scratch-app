
interface RunningScript {
    scriptId: string;
    ownerId: string;
    type: 'flag' | 'key' | 'click' | 'message' | 'loudness' | 'backdrop' | 'manual';
    startTime: number;
}

class StopManager {
    private static instance: StopManager;

    // Core stop states
    private globalStopAll = false;
    private stoppedScripts = new Set<string>();
    private stoppedSprites = new Set<string>();
    private contextStop = false;

    // Script tracking
    private runningScripts = new Map<string, RunningScript>();
    private stopCallbacks = new Set<() => void>();

    static getInstance(): StopManager {
        if (!this.instance) {
            this.instance = new StopManager();
        }
        return this.instance;
    }

    // Register a running script
    registerScript(scriptId: string, ownerId: string, type: RunningScript['type']): void {
        this.runningScripts.set(scriptId, {
            scriptId,
            ownerId,
            type,
            startTime: Date.now()
        });
    }

    // Unregister a script when it completes
    unregisterScript(scriptId: string): void {
        const script = this.runningScripts.get(scriptId);
        if (script) {
            this.runningScripts.delete(scriptId);
            this.stoppedScripts.delete(scriptId); // Clean up stop flag
        }
    }

    // Main stop condition checker - EXACT SCRATCH LOGIC
    shouldStop(scriptId?: string, ownerId?: string): boolean {
        // 1. Global stop all - everything stops immediately
        if (this.globalStopAll || this.contextStop) {
            return true;
        }

        // 2. Specific script stop
        if (scriptId && this.stoppedScripts.has(scriptId)) {
            return true;
        }

        // 3. Sprite-level stop - all scripts in this sprite should stop
        if (ownerId && this.stoppedSprites.has(ownerId)) {
            return true;
        }

        return false;
    }

    // STOP ALL - Auto-reset version
    stopAll(): void {

        this.globalStopAll = true;
        this.stoppedScripts.clear();
        this.stoppedSprites.clear();

        // Log what we're stopping
        const runningBySprite = new Map<string, number>();
        for (const script of this.runningScripts.values()) {
            const count = runningBySprite.get(script.ownerId) || 0;
            runningBySprite.set(script.ownerId, count + 1);
        }

        // Notify all stop callbacks
        this.stopCallbacks.forEach(callback => {
            try {
                callback();
            } catch (error) {
                console.error('Stop callback failed:', error);
            }
        });

        this.runningScripts.clear();

        // Schedule auto-reset when safe
        this.scheduleAutoReset('stopAll', 1000);
    }

    // STOP THIS SCRIPT - Auto-reset version
    stopThisScript(scriptId: string): void {
        if (!scriptId) return;
        this.stoppedScripts.add(scriptId);

        // Auto-reset this specific script flag after delay
        setTimeout(() => {
            this.stoppedScripts.delete(scriptId);
        }, 2000);
    }

    // STOP OTHER SCRIPTS IN SPRITE - Auto-reset version
    stopOtherScriptsInSprite(ownerId: string, currentScriptId?: string): void {
        if (!ownerId) return;


        // Find all scripts in this sprite except the current one
        const otherScripts = Array.from(this.runningScripts.values())
            .filter(s => s.ownerId === ownerId && s.scriptId !== currentScriptId);


        // Stop each individual script
        const scriptIds = otherScripts.map(script => {
            this.stoppedScripts.add(script.scriptId);
            return script.scriptId;
        });

        // Auto-reset these specific script flags after delay
        setTimeout(() => {
            scriptIds.forEach(id => this.stoppedScripts.delete(id));
        }, 2000);
    }

    // STOP ALL SCRIPTS IN SPRITE - Auto-reset version
    stopAllScriptsInSprite(ownerId: string): void {
        if (!ownerId) return;
        this.stoppedSprites.add(ownerId);

        // Auto-reset sprite stop flag after delay
        setTimeout(() => {
            this.stoppedSprites.delete(ownerId);
        }, 2000);
    }

    // Schedule auto-reset with safety checks
    private scheduleAutoReset(source: string, delay: number): void {
        setTimeout(() => {
            // Safety check: only reset if no scripts are actively running
            if (this.runningScripts.size === 0) {
                this.performAutoReset(source);
            } else {
                // Retry after additional delay
                setTimeout(() => {
                    this.performAutoReset(source + '_delayed');
                }, 1000);
            }
        }, delay);
    }

    // Perform the actual auto-reset
    private performAutoReset(source: string): void {
        console.log('performAutoReset', source);
        // Reset main stop flags to allow new scripts
        this.globalStopAll = false;
        this.contextStop = false;

        // Individual script and sprite flags are handled by their own timeouts
        // This prevents race conditions while allowing granular control

    }

    // Set context stop (from external shouldStop flag)
    setContextStop(shouldStop: boolean): void {
        if (this.contextStop !== shouldStop) {
            this.contextStop = shouldStop;
        }
    }

    // Manual reset all stop conditions (kept for emergency use)
    reset(): void {
        this.globalStopAll = false;
        this.contextStop = false;
        this.stoppedScripts.clear();
        this.stoppedSprites.clear();
        this.runningScripts.clear();
    }

    // Add stop callback (for external cleanup)
    addStopCallback(callback: () => void): () => void {
        this.stopCallbacks.add(callback);

        return () => {
            this.stopCallbacks.delete(callback);
        };
    }

    // Get running script count
    getRunningScriptCount(): number {
        return this.runningScripts.size;
    }

    // Get running scripts by sprite
    getScriptsBySprite(ownerId: string): RunningScript[] {
        return Array.from(this.runningScripts.values())
            .filter(script => script.ownerId === ownerId);
    }

    // Get all sprites with running scripts
    getActiveSprites(): string[] {
        const sprites = new Set<string>();
        for (const script of this.runningScripts.values()) {
            sprites.add(script.ownerId);
        }
        return Array.from(sprites);
    }

    // Check if any scripts are running
    hasRunningScripts(): boolean {
        return this.runningScripts.size > 0;
    }

    // Check if specific sprite has running scripts
    spriteHasRunningScripts(ownerId: string): boolean {
        return Array.from(this.runningScripts.values()).some(s => s.ownerId === ownerId);
    }

    // Get debug info
    getDebugInfo() {
        const scriptsBySprite = new Map<string, RunningScript[]>();
        for (const script of this.runningScripts.values()) {
            if (!scriptsBySprite.has(script.ownerId)) {
                scriptsBySprite.set(script.ownerId, []);
            }
            scriptsBySprite.get(script.ownerId)!.push(script);
        }

        return {
            globalStopAll: this.globalStopAll,
            contextStop: this.contextStop,
            stoppedScripts: Array.from(this.stoppedScripts),
            stoppedSprites: Array.from(this.stoppedSprites),
            totalRunning: this.runningScripts.size,
            activeSprites: this.getActiveSprites(),
            autoResetEnabled: true, // Indicates this version has auto-reset
            scriptsBySprite: Object.fromEntries(
                Array.from(scriptsBySprite.entries()).map(([sprite, scripts]) => [
                    sprite,
                    scripts.map(s => ({
                        id: s.scriptId,
                        type: s.type,
                        duration: Date.now() - s.startTime
                    }))
                ])
            )
        };
    }

    // Cleanup stopped scripts (maintenance)
    cleanup(): void {
        // Remove stopped scripts from running list
        for (const [scriptId] of this.runningScripts.entries()) {
            if (this.stoppedScripts.has(scriptId)) {
                this.runningScripts.delete(scriptId);
            }
        }

        // Clean up old stopped flags (scripts that are no longer tracked)
        for (const scriptId of this.stoppedScripts) {
            if (!this.runningScripts.has(scriptId)) {
                this.stoppedScripts.delete(scriptId);
            }
        }

        // Clean up stopped sprites that have no running scripts
        for (const spriteId of this.stoppedSprites) {
            if (!this.spriteHasRunningScripts(spriteId)) {
                this.stoppedSprites.delete(spriteId);
            }
        }
    }

    // Force immediate reset (for emergency situations)
    forceReset(): void {
        this.globalStopAll = false;
        this.contextStop = false;
        this.stoppedScripts.clear();
        this.stoppedSprites.clear();
    }
}

// Export singleton instance and utilities
export const stopManager = StopManager.getInstance();

// Updated utility functions
export const useEnhancedStopManager = () => {
    return {
        // Core stop checking
        shouldStop: (scriptId?: string, ownerId?: string) =>
            stopManager.shouldStop(scriptId, ownerId),

        // Script lifecycle
        registerScript: (scriptId: string, ownerId: string, type: RunningScript['type']) =>
            stopManager.registerScript(scriptId, ownerId, type),

        unregisterScript: (scriptId: string) =>
            stopManager.unregisterScript(scriptId),

        // Stop commands with AUTO-RESET
        stopAll: () => stopManager.stopAll(),

        stopThisScript: (scriptId: string) =>
            stopManager.stopThisScript(scriptId),

        stopOtherScriptsInSprite: (ownerId: string, currentScriptId?: string) =>
            stopManager.stopOtherScriptsInSprite(ownerId, currentScriptId),

        stopAllScriptsInSprite: (ownerId: string) =>
            stopManager.stopAllScriptsInSprite(ownerId),

        // Management
        reset: () => stopManager.reset(), // Manual reset still available

        forceReset: () => stopManager.forceReset(), // Emergency reset

        setContextStop: (shouldStop: boolean) =>
            stopManager.setContextStop(shouldStop),

        addStopCallback: (callback: () => void) =>
            stopManager.addStopCallback(callback),

        // Query functions
        getRunningCount: () => stopManager.getRunningScriptCount(),

        getScriptsBySprite: (ownerId: string) => stopManager.getScriptsBySprite(ownerId),

        getActiveSprites: () => stopManager.getActiveSprites(),

        hasRunning: () => stopManager.hasRunningScripts(),

        spriteHasRunning: (ownerId: string) => stopManager.spriteHasRunningScripts(ownerId),

        // Debug and maintenance
        debug: () => stopManager.getDebugInfo(),

        cleanup: () => stopManager.cleanup()
    };
};

export default StopManager;