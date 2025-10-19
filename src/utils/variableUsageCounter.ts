import { getVariableState } from './variableManager';
import { getBlocksFromWorkspace } from '@/components/blockly-custom';
import * as Blockly from 'blockly';

export interface VariableUsageInfo {
    totalUsage: number;
    usageBySprite: { [spriteId: string]: number };
    isGlobal: boolean;
    spriteId?: string;
}

/**
 * Count variable usage across all sprites and current workspace
 */
export const countVariableUsage = (
    variableName: string,
    currentSpriteId?: string,
    currentWorkspace?: any
): VariableUsageInfo => {
    const state = getVariableState();
    const usageBySprite: { [spriteId: string]: number } = {};
    let totalUsage = 0;

    // Determine if variable is global or sprite-specific
    let isGlobal = false;
    let spriteId: string | undefined;

    // Check if it's a global variable
    if (state.globalVariables[variableName]) {
        isGlobal = true;
    } else {
        // Check if it's a sprite-specific variable
        for (const [id, spriteVars] of Object.entries(state.spriteVariables)) {
            if (spriteVars[variableName]) {
                isGlobal = false;
                spriteId = id;
                break;
            }
        }
    }

    // Count usage in current workspace if provided
    if (currentWorkspace && currentSpriteId) {
        const currentBlocks = getBlocksFromWorkspace(currentWorkspace);
        const currentUsage = countVariableUsageInBlocks(currentBlocks, variableName);
        usageBySprite[currentSpriteId] = currentUsage;
        totalUsage += currentUsage;
    }

    // Count usage in all sprite blocks (from Redux store)
    // This would need to be passed from the component that has access to spriteBlocks
    // For now, we'll return the current workspace count

    return {
        totalUsage,
        usageBySprite,
        isGlobal,
        spriteId
    };
};

/**
 * Count variable usage in a list of blocks
 */
export const countVariableUsageInBlocks = (blocks: any[], variableName: string): number => {
    let count = 0;

    const countInBlock = (block: any): void => {
        if (!block) return;

        // Check if this block uses the variable
        if (block.type === 'variables_set' ||
            block.type === 'variables_change' ||
            block.type === 'variables_get' ||
            block.type === 'variables_show' ||
            block.type === 'variables_hide') {
            const blockVariable = block.getFieldValue?.('VAR') || block.VAR || block.variable;
            if (blockVariable === variableName) {
                count++;
            }
        }

        // Recursively check subcommands and nested blocks
        if (block.subcommands) {
            block.subcommands.forEach((sub: any) => countInBlock(sub));
        }
        if (block.elseSubcommands) {
            block.elseSubcommands.forEach((sub: any) => countInBlock(sub));
        }
        if (block.next) {
            countInBlock(block.next);
        }
        if (block.condition) {
            countInBlock(block.condition);
        }
        if (block.a) {
            countInBlock(block.a);
        }
        if (block.b) {
            countInBlock(block.b);
        }
        if (block.left) {
            countInBlock(block.left);
        }
        if (block.right) {
            countInBlock(block.right);
        }
        if (block.valueInput) {
            countInBlock(block.valueInput);
        }
    };

    blocks.forEach(block => countInBlock(block));
    return count;
};

/**
 * Count variable usage across all sprite blocks
 */
export const countVariableUsageAcrossAllSprites = (
    variableName: string,
    spriteBlocks: { [spriteId: string]: any },
    currentSpriteId?: string,
    currentWorkspace?: any
): VariableUsageInfo => {
    const state = getVariableState();
    const usageBySprite: { [spriteId: string]: number } = {};
    let totalUsage = 0;

    // Determine if variable is global or sprite-specific
    let isGlobal = false;
    let spriteId: string | undefined;

    // Check if it's a global variable
    if (state.globalVariables[variableName]) {
        isGlobal = true;
    } else {
        // Check if it's a sprite-specific variable
        for (const [id, spriteVars] of Object.entries(state.spriteVariables)) {
            if (spriteVars[variableName]) {
                isGlobal = false;
                spriteId = id;
                break;
            }
        }
    }

    // Count usage in all sprite blocks
    for (const [spriteId, serializedBlocks] of Object.entries(spriteBlocks)) {
        if (serializedBlocks) {
            try {
                // Deserialize blocks
                const temp = new Blockly.Workspace();
                Blockly.serialization.workspaces.load(serializedBlocks, temp);
                const blocks = getBlocksFromWorkspace(temp as any);
                temp.dispose();

                const usage = countVariableUsageInBlocks(blocks, variableName);
                if (usage > 0) {
                    usageBySprite[spriteId] = usage;
                    totalUsage += usage;
                }
            } catch (error) {
                console.warn(`Error counting variable usage in sprite ${spriteId}:`, error);
            }
        }
    }

    // Add current workspace usage if different from stored blocks
    if (currentWorkspace && currentSpriteId && !spriteBlocks[currentSpriteId]) {
        const currentBlocks = getBlocksFromWorkspace(currentWorkspace);
        const currentUsage = countVariableUsageInBlocks(currentBlocks, variableName);
        if (currentUsage > 0) {
            usageBySprite[currentSpriteId] = (usageBySprite[currentSpriteId] || 0) + currentUsage;
            totalUsage += currentUsage;
        }
    }

    return {
        totalUsage,
        usageBySprite,
        isGlobal,
        spriteId
    };
};

/**
 * Calculate deletion impact message
 */
export const getDeletionImpactMessage = (
    variableName: string,
    usageInfo: VariableUsageInfo,
    currentSpriteId?: string
): string => {
    const { totalUsage, usageBySprite, isGlobal } = usageInfo;

    if (totalUsage === 0) {
        return `Variable "${variableName}" is not used anywhere and can be safely deleted.`;
    }

    const currentSpriteUsage = currentSpriteId ? (usageBySprite[currentSpriteId] || 0) : 0;
    const otherSpritesUsage = totalUsage - currentSpriteUsage;
    const otherSpritesCount = Object.keys(usageBySprite).filter(id => id !== currentSpriteId).length;

    let message = `Variable "${variableName}" is used in ${totalUsage} place(s):\n`;

    if (currentSpriteUsage > 0) {
        message += `• Current sprite: ${currentSpriteUsage} usage(s)\n`;
    }

    if (otherSpritesUsage > 0) {
        message += `• Other sprites: ${otherSpritesUsage} usage(s) across ${otherSpritesCount} sprite(s)\n`;
    }

    if (isGlobal) {
        message += `\nThis is a global variable. Deleting it will affect all sprites that use it.`;
    } else {
        message += `\nThis is a sprite-specific variable. Deleting it will only affect the current sprite.`;
    }

    return message;
};
