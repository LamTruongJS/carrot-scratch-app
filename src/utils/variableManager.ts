export interface Variable {
    id: string;
    name: string;
    value: any;
    isGlobal: boolean;
    spriteId?: string; // Only for sprite-specific variables
    type: 'variable' | 'list';
}


export interface VariableState {
    globalVariables: { [name: string]: Variable };
    spriteVariables: { [spriteId: string]: { [name: string]: Variable } };
}

class VariableManager {
    private state: VariableState = {
        globalVariables: {},
        spriteVariables: {},
    };

    private listeners: Array<(state: VariableState) => void> = [];

    // Subscribe to state changes
    subscribe(listener: (state: VariableState) => void): () => void {
        this.listeners.push(listener);
        return () => {
            const index = this.listeners.indexOf(listener);
            if (index > -1) {
                this.listeners.splice(index, 1);
            }
        };
    }

    // Notify all listeners of state changes
    private notifyListeners(): void {
        this.listeners.forEach(listener => {
            try {
                listener({ ...this.state });
            } catch (error) {
                console.error('Error in variable state listener:', error);
            }
        });
    }

    // Get current state
    getState(): VariableState {
        return { ...this.state };
    }

    // Create a new variable
    createVariable(name: string, isGlobal: boolean, spriteId?: string, type: 'variable' | 'list' = 'variable'): void {
        const id = `${type}_${Date.now()}_${Math.random().toString(36).slice(2)}`;

        const variable: Variable = {
            id,
            name,
            value: type === 'variable' ? 0 : [],
            isGlobal,
            spriteId,
            type,
        };

        if (isGlobal) {
            this.state.globalVariables[name] = variable;
        } else if (spriteId) {
            if (!this.state.spriteVariables[spriteId]) {
                this.state.spriteVariables[spriteId] = {};
            }
            this.state.spriteVariables[spriteId][name] = variable;
        }

        this.notifyListeners();
        console.log(`📊 Created ${type}: ${name} (${isGlobal ? 'global' : 'sprite'})`);
    }

    // Set variable value
    setVariable(name: string, value: any, isGlobal: boolean, spriteId?: string): void {
        if (isGlobal) {
            if (this.state.globalVariables[name]) {
                this.state.globalVariables[name].value = value;
            }
        } else if (spriteId && this.state.spriteVariables[spriteId]?.[name]) {
            this.state.spriteVariables[spriteId][name].value = value;
        }

        this.notifyListeners();
    }

    // Change variable value by amount
    changeVariable(name: string, change: number, isGlobal: boolean, spriteId?: string): void {
        let currentValue: any = 0;
        if (isGlobal) {
            currentValue = this.state.globalVariables[name]?.value ?? 0;
        } else if (spriteId) {
            currentValue = this.state.spriteVariables[spriteId]?.[name]?.value ?? 0;
        }
        const newValue = Number(currentValue) + Number(change);
        this.setVariable(name, newValue, isGlobal, spriteId);
    }

    // Get variable value
    getVariable(name: string, isGlobal: boolean, spriteId?: string): any {
        if (isGlobal) {
            return this.state.globalVariables[name]?.value;
        } else if (spriteId) {
            return this.state.spriteVariables[spriteId]?.[name]?.value;
        }
        return undefined;
    }

    // Rename variable
    renameVariable(oldName: string, newName: string, isGlobal: boolean, spriteId?: string): void {
        if (isGlobal) {
            if (this.state.globalVariables[oldName]) {
                const variable = this.state.globalVariables[oldName];
                variable.name = newName;
                this.state.globalVariables[newName] = variable;
                delete this.state.globalVariables[oldName];

            }
        } else if (spriteId && this.state.spriteVariables[spriteId]?.[oldName]) {
            const variable = this.state.spriteVariables[spriteId][oldName];
            variable.name = newName;
            this.state.spriteVariables[spriteId][newName] = variable;
            delete this.state.spriteVariables[spriteId][oldName];

        }

        this.notifyListeners();
        console.log(`📊 Renamed variable: ${oldName} → ${newName}`);
    }

    // Delete variable
    deleteVariable(name: string, isGlobal: boolean, spriteId?: string): void {
        if (isGlobal) {
            delete this.state.globalVariables[name];
        } else if (spriteId) {
            if (this.state.spriteVariables[spriteId]) {
                delete this.state.spriteVariables[spriteId][name];
            }
        }

        this.notifyListeners();
        console.log(`📊 Deleted variable: ${name}`);
    }


    // List operations
    addToList(name: string, item: any, isGlobal: boolean, spriteId?: string): void {
        if (isGlobal) {
            if (this.state.globalVariables[name] && this.state.globalVariables[name].type === 'list') {
                (this.state.globalVariables[name].value as any[]).push(item);
            }
        } else if (spriteId && this.state.spriteVariables[spriteId]?.[name] && this.state.spriteVariables[spriteId][name].type === 'list') {
            (this.state.spriteVariables[spriteId][name].value as any[]).push(item);
        }

        this.notifyListeners();
    }

    deleteFromList(name: string, index: string | number, isGlobal: boolean, spriteId?: string): void {
        let list: any[] | undefined;
        if (isGlobal) {
            list = this.state.globalVariables[name]?.value as any[];
        } else if (spriteId) {
            list = this.state.spriteVariables[spriteId]?.[name]?.value as any[];
        }
        if (!list) return;

        if (index === 'all') {
            list.length = 0;
        } else {
            const idx = typeof index === 'string' ? parseInt(index) - 1 : index - 1;
            if (idx >= 0 && idx < list.length) {
                list.splice(idx, 1);
            }
        }

        this.notifyListeners();
    }

    insertToList(name: string, index: number, item: any, isGlobal: boolean, spriteId?: string): void {
        let list: any[] | undefined;
        if (isGlobal) {
            list = this.state.globalVariables[name]?.value as any[];
        } else if (spriteId) {
            list = this.state.spriteVariables[spriteId]?.[name]?.value as any[];
        }
        if (!list) return;

        const insertIndex = Math.max(0, Math.min(index - 1, list.length));
        list.splice(insertIndex, 0, item);

        this.notifyListeners();
    }

    replaceInList(name: string, index: string | number, item: any, isGlobal: boolean, spriteId?: string): void {
        let list: any[] | undefined;
        if (isGlobal) {
            list = this.state.globalVariables[name]?.value as any[];
        } else if (spriteId) {
            list = this.state.spriteVariables[spriteId]?.[name]?.value as any[];
        }
        if (!list || list.length === 0) return;

        let targetIndex: number;
        if (index === 'first') {
            targetIndex = 0;
        } else if (index === 'last') {
            targetIndex = list.length - 1;
        } else if (index === 'any') {
            targetIndex = Math.floor(Math.random() * list.length);
        } else {
            targetIndex = Number(index) - 1;
        }

        if (targetIndex >= 0 && targetIndex < list.length) {
            list[targetIndex] = item;
        }

        this.notifyListeners();
    }

    // Remove all variables for a sprite
    removeSpriteVariables(spriteId: string): void {
        delete this.state.spriteVariables[spriteId];

        this.notifyListeners();
        console.log(`📊 Removed all variables for sprite: ${spriteId}`);
    }


    // Get all variables for a sprite (for "only this sprite" category)
    getSpriteVariables(spriteId: string): Variable[] {
        const spriteVars = this.state.spriteVariables[spriteId];
        return spriteVars ? Object.values(spriteVars) : [];
    }

    // Get all global variables (for "all sprites" category)
    getGlobalVariables(): Variable[] {
        return Object.values(this.state.globalVariables);
    }

    // Get all variables (global + sprite-specific)
    getAllVariables(): Variable[] {
        const globalVars = this.getGlobalVariables();
        const spriteVars = Object.values(this.state.spriteVariables).flatMap(spriteVars => Object.values(spriteVars));
        return [...globalVars, ...spriteVars];
    }

    // Get item from list
    getItemFromList(name: string, index: string | number, isGlobal: boolean, spriteId?: string): any {
        let list: any[] | undefined;
        if (isGlobal) {
            list = this.state.globalVariables[name]?.value as any[];
        } else if (spriteId) {
            list = this.state.spriteVariables[spriteId]?.[name]?.value as any[];
        }

        if (!list || list.length === 0) {
            return '';
        }

        let targetIndex: number;
        if (index === 'first') {
            targetIndex = 0;
        } else if (index === 'last') {
            targetIndex = list.length - 1;
        } else if (index === 'random') {
            targetIndex = Math.floor(Math.random() * list.length);
        } else {
            targetIndex = Number(index) - 1; // Convert to 0-based index
        }

        if (targetIndex >= 0 && targetIndex < list.length) {
            return list[targetIndex];
        }
        return '';
    }

    // Get list length
    getListLength(name: string, isGlobal: boolean, spriteId?: string): number {
        let list: any[] | undefined;
        if (isGlobal) {
            list = this.state.globalVariables[name]?.value as any[];
        } else if (spriteId) {
            list = this.state.spriteVariables[spriteId]?.[name]?.value as any[];
        }
        return list?.length ?? 0;
    }

    // Check if list contains item
    listContains(name: string, item: any, isGlobal: boolean, spriteId?: string): boolean {
        let list: any[] | undefined;
        if (isGlobal) {
            list = this.state.globalVariables[name]?.value as any[];
        } else if (spriteId) {
            list = this.state.spriteVariables[spriteId]?.[name]?.value as any[];
        }
        if (!list) return false;
        return list.includes(item);
    }

    // Clear all variables
    clearAllVariables(): void {
        this.state.globalVariables = {};
        this.state.spriteVariables = {};

        this.notifyListeners();
        console.log('📊 Cleared all variables');
    }

    // Load variables from saved state
    loadVariables(variableState: VariableState): void {
        this.state.globalVariables = { ...variableState.globalVariables };
        this.state.spriteVariables = { ...variableState.spriteVariables };

        this.notifyListeners();
        console.log('📊 Loaded variables from saved state');
    }

    // Dispose and cleanup
    dispose(): void {
        this.clearAllVariables();
        this.listeners = [];
        console.log('🗑️ VariableManager disposed');
    }
}

// Create singleton instance
const variableManager = new VariableManager();

// Export functions
export const createVariable = (name: string, isGlobal: boolean, spriteId?: string, type: 'variable' | 'list' = 'variable') =>
    variableManager.createVariable(name, isGlobal, spriteId, type);

export const setVariable = (name: string, value: any, isGlobal: boolean, spriteId?: string) =>
    variableManager.setVariable(name, value, isGlobal, spriteId);

export const changeVariable = (name: string, change: number, isGlobal: boolean, spriteId?: string) =>
    variableManager.changeVariable(name, change, isGlobal, spriteId);

export const getVariable = (name: string, isGlobal: boolean, spriteId?: string) =>
    variableManager.getVariable(name, isGlobal, spriteId);

export const renameVariable = (oldName: string, newName: string, isGlobal: boolean, spriteId?: string) =>
    variableManager.renameVariable(oldName, newName, isGlobal, spriteId);

export const deleteVariable = (name: string, isGlobal: boolean, spriteId?: string) =>
    variableManager.deleteVariable(name, isGlobal, spriteId);


export const addToList = (name: string, item: any, isGlobal: boolean, spriteId?: string) =>
    variableManager.addToList(name, item, isGlobal, spriteId);

export const deleteFromList = (name: string, index: string | number, isGlobal: boolean, spriteId?: string) =>
    variableManager.deleteFromList(name, index, isGlobal, spriteId);

export const insertToList = (name: string, index: number, _item: any, isGlobal: boolean, spriteId?: string) =>
    variableManager.insertToList(name, index, isGlobal, !!spriteId);

export const replaceInList = (name: string, index: string | number, _item: any, isGlobal: boolean, spriteId?: string) =>
    variableManager.replaceInList(name, index, isGlobal, !!spriteId);

export const removeSpriteVariables = (spriteId: string) =>
    variableManager.removeSpriteVariables(spriteId);


export const getSpriteVariables = (spriteId: string) =>
    variableManager.getSpriteVariables(spriteId);

export const getGlobalVariables = () =>
    variableManager.getGlobalVariables();

export const getAllVariables = () =>
    variableManager.getAllVariables();

export const subscribeToVariables = (listener: (state: VariableState) => void) =>
    variableManager.subscribe(listener);

export const getVariableState = () =>
    variableManager.getState();

export const clearAllVariables = () =>
    variableManager.clearAllVariables();

export const loadVariables = (variableState: VariableState) =>
    variableManager.loadVariables(variableState);

export const disposeVariableManager = () =>
    variableManager.dispose();

export const getItemFromList = (name: string, index: string | number, isGlobal: boolean, spriteId?: string) =>
    variableManager.getItemFromList(name, index, isGlobal, spriteId);

export const getListLength = (name: string, isGlobal: boolean, spriteId?: string) =>
    variableManager.getListLength(name, isGlobal, spriteId);

export const listContains = (name: string, item: any, isGlobal: boolean, spriteId?: string) =>
    variableManager.listContains(name, item, isGlobal, spriteId);

// Export the manager instance for advanced usage
export { variableManager };
