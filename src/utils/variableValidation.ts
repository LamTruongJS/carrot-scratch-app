import { getVariableState } from './variableManager';

export interface VariableValidationResult {
    isValid: boolean;
    errorMessage?: string;
    conflictingScope?: 'global' | 'sprite';
    conflictingSpriteId?: string;
}

/**
 * Check if a variable name already exists in global or sprite variables
 * @param variableName - The variable name to check
 * @param currentSpriteId - Current sprite ID (for sprite-specific check)
 * @param excludeVariableName - Variable name to exclude from check (useful for rename)
 * @param isGlobal - Whether this is a global variable (affects validation scope)
 * @returns Validation result with error details
 */
export const validateVariableName = (
    variableName: string,
    currentSpriteId?: string | number,
    excludeVariableName?: string,
    isGlobal?: boolean
): VariableValidationResult => {
    const state = getVariableState();

    // Check global variables
    if (state.globalVariables[variableName] && variableName !== excludeVariableName) {
        return {
            isValid: false,
            errorMessage: `Variable "${variableName}" already exists as a global variable`,
            conflictingScope: 'global'
        };
    }

    // For global variables, also check all sprite variables
    if (isGlobal) {
        for (const spriteId in state.spriteVariables) {
            if (state.spriteVariables[spriteId][variableName] && variableName !== excludeVariableName) {
                return {
                    isValid: false,
                    errorMessage: `Variable "${variableName}" already exists in sprite`,
                    conflictingScope: 'sprite',
                    conflictingSpriteId: spriteId
                };
            }
        }
    }

    // For sprite variables, only check current sprite (not other sprites)
    if (!isGlobal && currentSpriteId && state.spriteVariables[currentSpriteId]) {
        if (state.spriteVariables[currentSpriteId][variableName] && variableName !== excludeVariableName) {
            return {
                isValid: false,
                errorMessage: `Variable "${variableName}" already exists in this sprite`,
                conflictingScope: 'sprite',
                conflictingSpriteId: String(currentSpriteId)
            };
        }
    }

    return {
        isValid: true
    };
};

/**
 * Check if a variable name is valid (not empty, no special characters, etc.)
 * @param variableName - The variable name to validate
 * @returns Validation result
 */
export const validateVariableNameFormat = (variableName: string): VariableValidationResult => {
    if (!variableName || variableName.trim() === '') {
        return {
            isValid: false,
            errorMessage: 'Variable name cannot be empty'
        };
    }

    if (variableName.length > 50) {
        return {
            isValid: false,
            errorMessage: 'Variable name must be 50 characters or less'
        };
    }

    // Check for invalid characters (basic validation)
    const invalidChars = /[<>:"/\\|?*]/;
    if (invalidChars.test(variableName)) {
        return {
            isValid: false,
            errorMessage: 'Variable name contains invalid characters'
        };
    }

    return {
        isValid: true
    };
};

/**
 * Combined validation for variable names
 * @param variableName - The variable name to validate
 * @param currentSpriteId - Current sprite ID
 * @param excludeVariableName - Variable name to exclude from duplicate check
 * @param isGlobal - Whether this is a global variable (affects validation scope)
 * @returns Combined validation result
 */
export const validateVariableNameComplete = (
    variableName: string,
    currentSpriteId?: string | number,
    excludeVariableName?: string,
    isGlobal?: boolean
): VariableValidationResult => {
    // First check format
    const formatValidation = validateVariableNameFormat(variableName);
    if (!formatValidation.isValid) {
        return formatValidation;
    }

    // Then check for duplicates
    return validateVariableName(variableName, currentSpriteId, excludeVariableName, isGlobal);
};
