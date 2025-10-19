import { getVariableState } from './variableManager';

/**
 * Check if variable blocks should be visible based on available variables
 */
export const shouldShowVariableBlocks = (currentSpriteId?: string): boolean => {
    const state = getVariableState();

    // Count global variables
    const globalVariableCount = Object.keys(state.globalVariables).length;

    // Count sprite-specific variables
    const spriteVariableCount = currentSpriteId
        ? Object.keys(state.spriteVariables[currentSpriteId] || {}).length
        : 0;

    // Show blocks if there are any variables (global or sprite-specific)
    return globalVariableCount > 0 || spriteVariableCount > 0;
};

/**
 * Get the visibility state for different variable block types
 */
export const getVariableBlockVisibility = (currentSpriteId?: string) => {
    const hasVariables = shouldShowVariableBlocks(currentSpriteId);

    return {
        // Always show "Make a Variable" block
        makeVariable: true,

        // Show other variable blocks only if there are variables
        setVariable: hasVariables,
        changeVariable: hasVariables,
        showVariable: hasVariables,
        hideVariable: hasVariables,
        variableValue: hasVariables,
    };
};
