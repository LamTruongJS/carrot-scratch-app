/**
 * Centralized drag state management for smooth Blockly interactions
 * This helps coordinate between workspace operations and drag states
 */

interface DragState {
    isDragging: boolean;
    isToolboxDrag: boolean;
    dragStartTime: number;
    dragStartPosition: { x: number; y: number } | null;
    draggedBlockId: string | null;
    pendingSave: boolean;
    lastSaveTime: number;
}

interface DragCallbacks {
    onDragStart?: (state: DragState) => void;
    onDragEnd?: (state: DragState) => void;
    onSaveDeferred?: (spriteId: string) => void;
}

class DragStateManager {
    private state: DragState = {
        isDragging: false,
        isToolboxDrag: false,
        dragStartTime: 0,
        dragStartPosition: null,
        draggedBlockId: null,
        pendingSave: false,
        lastSaveTime: 0,
    };

    private callbacks: DragCallbacks = {};
    private saveTimeouts = new Map<string, NodeJS.Timeout>();
    private workspace: any = null;

    constructor() {
        this.setupGlobalListeners();
    }

    setWorkspace(workspace: any) {
        this.workspace = workspace;
    }

    setCallbacks(callbacks: DragCallbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }

    private setupGlobalListeners() {
        // Use capture phase to catch events early
        document.addEventListener('mousedown', this.handleMouseDown, true);
        document.addEventListener('mouseup', this.handleMouseUp, true);
        document.addEventListener('mousemove', this.handleMouseMove, true);
    }

    private handleMouseDown = (e: MouseEvent) => {
        const target = e.target as Element;

        // Enhanced detection for drag sources
        const isFromToolbox = this.isFromToolbox(target);
        const isFromWorkspace = this.isFromWorkspace(target);
        const isBlockElement = this.isBlockElement(target);

        if (isFromToolbox || isFromWorkspace || isBlockElement) {
            this.startDrag({
                isFromToolbox,
                position: { x: e.clientX, y: e.clientY },
                target,
            });
        }
    };

    private handleMouseUp = (_e: MouseEvent) => {
        if (this.state.isDragging) {
            this.endDrag();
        }
    };

    private handleMouseMove = (e: MouseEvent) => {
        if (this.state.isDragging && this.state.dragStartPosition) {
            const deltaX = Math.abs(e.clientX - this.state.dragStartPosition.x);
            const deltaY = Math.abs(e.clientY - this.state.dragStartPosition.y);

            // Update drag state if significant movement
            if (deltaX > 5 || deltaY > 5) {
                // This is a real drag operation, not just a click
            }
        }
    };

    private isFromToolbox(target: Element): boolean {
        return !!(
            target.closest('.blocklyToolboxDiv') ||
            target.closest('.blocklyFlyout') ||
            target.closest('.blocklyFlyoutButton')
        );
    }

    private isFromWorkspace(target: Element): boolean {
        return !!(
            target.closest('.blocklyWorkspace') &&
            !target.closest('.blocklyToolboxDiv') &&
            !target.closest('.blocklyFlyout')
        );
    }

    private isBlockElement(target: Element): boolean {
        return !!(
            target.closest('.blocklyDraggable') ||
            target.classList.contains('blocklyDraggable') ||
            target.closest('.blocklyBlockCanvas .blocklyDraggable')
        );
    }

    private startDrag({ isFromToolbox, position, target }: {
        isFromToolbox: boolean;
        position: { x: number; y: number };
        target: Element;
    }) {
        this.state = {
            ...this.state,
            isDragging: true,
            isToolboxDrag: isFromToolbox,
            dragStartTime: Date.now(),
            dragStartPosition: position,
            draggedBlockId: this.extractBlockId(target),
        };

        console.log('Drag started:', {
            isFromToolbox,
            blockId: this.state.draggedBlockId,
            timestamp: this.state.dragStartTime,
        });

        this.callbacks.onDragStart?.(this.state);
    }

    private endDrag() {
        const dragDuration = Date.now() - this.state.dragStartTime;

        console.log('Drag ended:', {
            duration: dragDuration + 'ms',
            wasToolboxDrag: this.state.isToolboxDrag,
            blockId: this.state.draggedBlockId,
        });

        // Small delay to let Blockly finish its internal operations
        setTimeout(() => {
            const oldState = { ...this.state };

            this.state = {
                ...this.state,
                isDragging: false,
                isToolboxDrag: false,
                draggedBlockId: null,
                dragStartPosition: null,
            };

            this.callbacks.onDragEnd?.(oldState);
        }, 100);
    }

    private extractBlockId(target: Element): string | null {
        // Try to find block ID from various possible attributes
        const blockElement = target.closest('[data-id]') ||
            target.closest('.blocklyDraggable');

        if (blockElement) {
            return blockElement.getAttribute('data-id') || null;
        }

        return null;
    }

    // Public API methods
    isDragging(): boolean {
        return this.state.isDragging;
    }

    isToolboxDrag(): boolean {
        return this.state.isToolboxDrag;
    }

    getDragState(): Readonly<DragState> {
        return { ...this.state };
    }

    // Enhanced save management with proper debouncing
    deferredSave(spriteId: string, delay: number = 500) {
        // Clear any existing timeout for this sprite
        const existingTimeout = this.saveTimeouts.get(spriteId);
        if (existingTimeout) {
            clearTimeout(existingTimeout);
        }

        // Set new timeout
        const timeout = setTimeout(() => {
            if (!this.state.isDragging) {
                this.state.pendingSave = false;
                this.state.lastSaveTime = Date.now();
                this.callbacks.onSaveDeferred?.(spriteId);
                this.saveTimeouts.delete(spriteId);
            } else {
                // If still dragging, defer again
                this.deferredSave(spriteId, delay);
            }
        }, delay);

        this.saveTimeouts.set(spriteId, timeout);
        this.state.pendingSave = true;
    }

    shouldDeferOperation(): boolean {
        // Defer operations if:
        // 1. Currently dragging
        // 2. Recently started dragging (within 100ms)
        // 3. Workspace is in an unstable state
        const recentDragStart = Date.now() - this.state.dragStartTime < 100;
        const workspaceDragging = this.workspace?.isDragging?.() || false;

        return this.state.isDragging || recentDragStart || workspaceDragging;
    }

    canPerformSave(): boolean {
        // Can save if:
        // 1. Not currently dragging
        // 2. At least 200ms since last save
        // 3. No pending saves
        const timeSinceLastSave = Date.now() - this.state.lastSaveTime;
        return !this.state.isDragging &&
            timeSinceLastSave > 200 &&
            !this.state.pendingSave;
    }

    forceSave(spriteId: string) {
        // Clear any pending timeouts and save immediately
        const timeout = this.saveTimeouts.get(spriteId);
        if (timeout) {
            clearTimeout(timeout);
            this.saveTimeouts.delete(spriteId);
        }

        this.state.pendingSave = false;
        this.state.lastSaveTime = Date.now();
        this.callbacks.onSaveDeferred?.(spriteId);
    }

    cleanup() {
        // Clear all timeouts
        this.saveTimeouts.forEach(timeout => clearTimeout(timeout));
        this.saveTimeouts.clear();

        // Remove global listeners
        document.removeEventListener('mousedown', this.handleMouseDown, true);
        document.removeEventListener('mouseup', this.handleMouseUp, true);
        document.removeEventListener('mousemove', this.handleMouseMove, true);

        // Reset state
        this.state = {
            isDragging: false,
            isToolboxDrag: false,
            dragStartTime: 0,
            dragStartPosition: null,
            draggedBlockId: null,
            pendingSave: false,
            lastSaveTime: 0,
        };
    }

    // Debug methods
    getDebugInfo() {
        return {
            state: { ...this.state },
            pendingTimeouts: this.saveTimeouts.size,
            workspaceState: this.workspace ? {
                isDragging: this.workspace.isDragging?.() || false,
                isVisible: this.workspace.isVisible?.() || false,
            } : null,
        };
    }
}

// Create singleton instance
export const dragStateManager = new DragStateManager();

// Utility functions for easier integration
export const useDragState = () => {
    return {
        isDragging: () => dragStateManager.isDragging(),
        isToolboxDrag: () => dragStateManager.isToolboxDrag(),
        shouldDefer: () => dragStateManager.shouldDeferOperation(),
        canSave: () => dragStateManager.canPerformSave(),
        deferSave: (spriteId: string, delay?: number) =>
            dragStateManager.deferredSave(spriteId, delay),
        forceSave: (spriteId: string) => dragStateManager.forceSave(spriteId),
        getState: () => dragStateManager.getDragState(),
        debug: () => dragStateManager.getDebugInfo(),
    };
};

// Hook for React components
export const useBlocklyDragState = (workspace?: any) => {
    if (workspace) {
        dragStateManager.setWorkspace(workspace);
    }

    return useDragState();
};