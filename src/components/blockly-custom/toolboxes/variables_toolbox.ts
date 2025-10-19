import { BLOCK_COLORS, VARIABLES_KEY } from '../constants';
import { getVariableBlockVisibility } from '@/utils/variableBlockVisibility';
import type { Translations } from '@/contexts/i18nContext';

interface ToolboxBlock {
    kind: string;
    type: string;
    inputs?: {
        [key: string]: {
            shadow: {
                type: string;
                fields: { [key: string]: any };
            };
        };
    };
}

export const createVariablesToolbox = (t: Translations, currentSpriteId?: string) => {
    const visibility = getVariableBlockVisibility(currentSpriteId);

    const contents: ToolboxBlock[] = [
        { kind: 'block', type: VARIABLES_KEY.MAKE_VARIABLE },
    ];

    // Add other variable blocks only if there are variables
    if (visibility.setVariable) {
        contents.push({
            kind: 'block',
            type: VARIABLES_KEY.SET_VARIABLE,
            inputs: {
                VALUE: {
                    shadow: {
                        type: 'operator_text_input',
                        fields: { TEXT: '0' }
                    }
                }
            }
        });
    }

    if (visibility.changeVariable) {
        contents.push({
            kind: 'block',
            type: VARIABLES_KEY.CHANGE_VARIABLE,
            inputs: {
                VALUE: {
                    shadow: {
                        type: 'operator_text_input',
                        fields: { TEXT: '1' }
                    }
                }
            }
        });
    }

    if (visibility.showVariable) {
        contents.push({ kind: 'block', type: VARIABLES_KEY.SHOW_VARIABLE });
    }

    if (visibility.hideVariable) {
        contents.push({ kind: 'block', type: VARIABLES_KEY.HIDE_VARIABLE });
    }

    if (visibility.variableValue) {
        contents.push({ kind: 'block', type: VARIABLES_KEY.VARIABLE_VALUE });
    }

    const toolboxConfig = {
        kind: 'category',
        name: t.blockly.categories.variables,
        colour: BLOCK_COLORS.VARIABLES,
        contents,
    };

    return toolboxConfig;
};

// No longer exporting these functions as they are not needed
