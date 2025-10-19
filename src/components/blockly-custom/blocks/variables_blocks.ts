import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import 'blockly/javascript';
import 'blockly/msg/en';
import { BLOCK_COLORS, VARIABLES_KEY } from '../constants';
import { getVariableOptions } from '@/utils';
import { getVariableBlockVisibility } from '@/utils/variableBlockVisibility';
import type { Translations } from '@/contexts/i18nContext';

export const defineVariablesBlocks = (t?: Translations, currentSpriteId?: string) => {
    // Get visibility state for variable blocks
    const visibility = getVariableBlockVisibility(currentSpriteId);

    // Helper function to create dropdown field with variable options including rename/delete
    const createVariableDropdownWithActions = (block: any) => {
        const dropdown = new Blockly.FieldDropdown(() => {
            const options = getVariableOptions();
            // Add rename and delete options at the end
            const actionOptions: [string, string][] = [
                ...options,
                // ['---', '---'], // Separator
                [t?.ui.renameVariable || 'Rename variable', 'RENAME_VARIABLE'],
                [t?.ui.deleteVariable || 'Delete variable', 'DELETE_VARIABLE']
            ];
            return actionOptions;
        });

        // Add change handler for rename/delete actions
        dropdown.setValidator((newValue) => {
            if (newValue === 'RENAME_VARIABLE') {
                // Trigger rename dialog
                const currentValue = block.getFieldValue('VAR') || (t?.ui.myVariable || 'my variable');
                window.dispatchEvent(new CustomEvent('variableRename', {
                    detail: { currentValue }
                }));
                return currentValue; // Keep current value
            } else if (newValue === 'DELETE_VARIABLE') {
                // Check if trying to delete "my variable"
                const currentValue = block.getFieldValue('VAR') || (t?.ui.myVariable || 'my variable');
                if (currentValue === (t?.ui.myVariable || 'my variable')) {
                    alert(t?.ui.cannotDeleteDefaultVariable || 'Cannot delete the default "my variable"');
                    return currentValue; // Keep current value
                }
                // Trigger delete confirmation
                window.dispatchEvent(new CustomEvent('variableDelete', {
                    detail: { currentValue }
                }));
                return currentValue; // Keep current value
            }
            return newValue; // Allow normal variable selection
        });

        return dropdown;
    };

    // Helper function to create dropdown field with dynamic list options
    // const createListDropdown = () => {
    //     return new Blockly.FieldDropdown(() => getListOptions());
    // };

    // Make a Variable block (non-draggable, click to create variable)
    Blockly.Blocks[VARIABLES_KEY.MAKE_VARIABLE] = {
        init: function () {
            this.appendDummyInput()
                .appendField(t?.blockly.blocks.makeVariable || 'Make a Variable');
            this.setPreviousStatement(false);
            this.setNextStatement(false);
            this.setOutput(false);
            this.setColour(BLOCK_COLORS.VARIABLES);
            this.setTooltip(t?.blockly.blocks.makeVariableTooltip || 'Click to create a new variable');
            this.setHelpUrl('');
            // Make this block non-draggable
            this.setMovable(false);
            this.setDeletable(false);
        },
    };

    // // Make a List block
    // Blockly.Blocks[VARIABLES_KEY.MAKE_LIST] = {
    //     init: function () {
    //         this.appendDummyInput()
    //             .appendField(t?.blockly.blocks.makeList || 'Make a List');
    //         this.setPreviousStatement(true);
    //         this.setNextStatement(true);
    //         this.setColour(BLOCK_COLORS.VARIABLES);
    //         this.setTooltip(t?.blockly.blocks.makeListTooltip || 'Create a new list');
    //         this.setHelpUrl('');
    //     },
    // };

    // Set variable block
    if (visibility.setVariable) {
        Blockly.Blocks[VARIABLES_KEY.SET_VARIABLE] = {
            init: function () {
                this.appendDummyInput()
                    .appendField(t?.blockly.blocks.set || 'set')
                    .appendField(createVariableDropdownWithActions(this), 'VAR')
                    .appendField(t?.blockly.blocks.toVar || 'to');
                this.appendValueInput('VALUE')
                    .setCheck(null); // Accept all value types
                this.setInputsInline(true);
                this.setPreviousStatement(true);
                this.setNextStatement(true);
                this.setColour(BLOCK_COLORS.VARIABLES);
                this.setTooltip(t?.blockly.blocks.setVariableTooltip || 'Set a variable to any value');
            },
        };
    } else {
        // Hide the block by making it undefined
        delete Blockly.Blocks[VARIABLES_KEY.SET_VARIABLE];
    }

    // Change variable block
    if (visibility.changeVariable) {
        Blockly.Blocks[VARIABLES_KEY.CHANGE_VARIABLE] = {
            init: function () {
                this.appendDummyInput()
                    .appendField(t?.blockly.blocks.change || 'change')
                    .appendField(createVariableDropdownWithActions(this), 'VAR')
                    .appendField(t?.blockly.blocks.by || 'by');
                this.appendValueInput('VALUE')
                    .setCheck(null); // Accept all value types
                this.setInputsInline(true);
                this.setPreviousStatement(true);
                this.setNextStatement(true);
                this.setColour(BLOCK_COLORS.VARIABLES);
                this.setTooltip(t?.blockly.blocks.changeVariableTooltip || 'Change a variable by any value');
            },
        };
    } else {
        delete Blockly.Blocks[VARIABLES_KEY.CHANGE_VARIABLE];
    }

    // Show variable block
    if (visibility.showVariable) {
        Blockly.Blocks[VARIABLES_KEY.SHOW_VARIABLE] = {
            init: function () {
                this.appendDummyInput()
                    .appendField(t?.blockly.blocks.showVar || 'show')
                    .appendField(createVariableDropdownWithActions(this), 'VAR');
                this.setPreviousStatement(true);
                this.setNextStatement(true);
                this.setColour(BLOCK_COLORS.VARIABLES);
                this.setTooltip(t?.blockly.blocks.showVariableTooltip || 'Show a variable on the stage');
            },
        };
    } else {
        delete Blockly.Blocks[VARIABLES_KEY.SHOW_VARIABLE];
    }

    // Hide variable block
    if (visibility.hideVariable) {
        Blockly.Blocks[VARIABLES_KEY.HIDE_VARIABLE] = {
            init: function () {
                this.appendDummyInput()
                    .appendField(t?.blockly.blocks.hideVar || 'hide')
                    .appendField(createVariableDropdownWithActions(this), 'VAR');
                this.setPreviousStatement(true);
                this.setNextStatement(true);
                this.setColour(BLOCK_COLORS.VARIABLES);
                this.setTooltip(t?.blockly.blocks.hideVariableTooltip || 'Hide a variable from the stage');
            },
        };
    } else {
        delete Blockly.Blocks[VARIABLES_KEY.HIDE_VARIABLE];
    }

    // Get variable value block
    if (visibility.variableValue) {
        Blockly.Blocks[VARIABLES_KEY.VARIABLE_VALUE] = {
            init: function () {
                this.appendDummyInput()
                    .appendField(createVariableDropdownWithActions(this), 'VAR');
                this.setOutput(true, null);
                this.setColour(BLOCK_COLORS.VARIABLES);
                this.setTooltip(t?.blockly.blocks.variableValueTooltip || 'Get the value of a variable');
            },
        };
    } else {
        delete Blockly.Blocks[VARIABLES_KEY.VARIABLE_VALUE];
    }


    // // List blocks
    // Blockly.Blocks[VARIABLES_KEY.LIST_ADD] = {
    //     init: function () {
    //         this.appendDummyInput()
    //             .appendField(t?.blockly.blocks.addVar || 'add')
    //             .appendField(createListDropdown(), 'LIST')
    //             .appendField(t?.blockly.blocks.toList || 'to list');
    //         this.appendValueInput('ITEM')
    //             .setCheck(null);
    //         this.setInputsInline(true);
    //         this.setPreviousStatement(true);
    //         this.setNextStatement(true);
    //         this.setColour(BLOCK_COLORS.VARIABLES);
    //         this.setTooltip(t?.blockly.blocks.addToListTooltip || 'Add an item to a list');
    //     },
    // };

    // Blockly.Blocks[VARIABLES_KEY.LIST_DELETE] = {
    //     init: function () {
    //         this.appendDummyInput()
    //             .appendField(t?.blockly.blocks.deleteVar || 'delete')
    //             .appendField(t?.blockly.blocks.item || 'item')
    //             .appendField(new Blockly.FieldDropdown([
    //                 [t?.blockly.blocks.first || 'first', '1'],
    //                 [t?.blockly.blocks.last || 'last', '-1'],
    //                 [t?.blockly.blocks.all || 'all', 'all']
    //             ]), 'INDEX')
    //             .appendField(t?.blockly.blocks.ofList || 'of list')
    //             .appendField(createListDropdown(), 'LIST');
    //         this.setInputsInline(true);
    //         this.setPreviousStatement(true);
    //         this.setNextStatement(true);
    //         this.setColour(BLOCK_COLORS.VARIABLES);
    //         this.setTooltip(t?.blockly.blocks.deleteFromListTooltip || 'Delete an item from a list');
    //     },
    // };

    // Blockly.Blocks[VARIABLES_KEY.LIST_INSERT] = {
    //     init: function () {
    //         this.appendDummyInput()
    //             .appendField(t?.blockly.blocks.insert || 'insert')
    //             .appendField(createListDropdown(), 'LIST')
    //             .appendField(t?.blockly.blocks.at || 'at');
    //         this.appendValueInput('INDEX')
    //             .setCheck('Number');
    //         this.appendDummyInput()
    //             .appendField(t?.blockly.blocks.item || 'item');
    //         this.appendValueInput('ITEM')
    //             .setCheck(null);
    //         this.setInputsInline(true);
    //         this.setPreviousStatement(true);
    //         this.setNextStatement(true);
    //         this.setColour(BLOCK_COLORS.VARIABLES);
    //         this.setTooltip(t?.blockly.blocks.insertToListTooltip || 'Insert an item into a list at a specific position');
    //     },
    // };

    // Blockly.Blocks[VARIABLES_KEY.LIST_REPLACE] = {
    //     init: function () {
    //         this.appendDummyInput()
    //             .appendField(t?.blockly.blocks.replace || 'replace')
    //             .appendField(t?.blockly.blocks.item || 'item')
    //             .appendField(new Blockly.FieldDropdown([
    //                 [t?.blockly.blocks.first || 'first', '1'],
    //                 [t?.blockly.blocks.last || 'last', '-1'],
    //                 [t?.blockly.blocks.any || 'any', 'any']
    //             ]), 'INDEX')
    //             .appendField(t?.blockly.blocks.ofList || 'of list')
    //             .appendField(createListDropdown(), 'LIST')
    //             .appendField(t?.blockly.blocks.with || 'with');
    //         this.appendValueInput('ITEM')
    //             .setCheck(null);
    //         this.setInputsInline(true);
    //         this.setPreviousStatement(true);
    //         this.setNextStatement(true);
    //         this.setColour(BLOCK_COLORS.VARIABLES);
    //         this.setTooltip(t?.blockly.blocks.replaceInListTooltip || 'Replace an item in a list');
    //     },
    // };

    // Blockly.Blocks[VARIABLES_KEY.LIST_ITEM] = {
    //     init: function () {
    //         this.appendDummyInput()
    //             .appendField(t?.blockly.blocks.item || 'item')
    //             .appendField(new Blockly.FieldDropdown([
    //                 [t?.blockly.blocks.first || 'first', '1'],
    //                 [t?.blockly.blocks.last || 'last', '-1'],
    //                 [t?.blockly.blocks.randomVar || 'random', 'random'],
    //                 [t?.blockly.blocks.any || 'any', 'any']
    //             ]), 'INDEX')
    //             .appendField(t?.blockly.blocks.ofList || 'of list')
    //             .appendField(createListDropdown(), 'LIST');
    //         this.setOutput(true, null);
    //         this.setColour(BLOCK_COLORS.VARIABLES);
    //         this.setTooltip(t?.blockly.blocks.getItemFromListTooltip || 'Get an item from a list');
    //     },
    // };

    // Blockly.Blocks[VARIABLES_KEY.LIST_LENGTH] = {
    //     init: function () {
    //         this.appendDummyInput()
    //             .appendField(t?.blockly.blocks.lengthVar || 'length')
    //             .appendField(t?.blockly.blocks.ofList || 'of list')
    //             .appendField(createListDropdown(), 'LIST');
    //         this.setOutput(true, 'Number');
    //         this.setColour(BLOCK_COLORS.VARIABLES);
    //         this.setTooltip(t?.blockly.blocks.listLengthTooltip || 'Get the length of a list');
    //     },
    // };

    // Blockly.Blocks[VARIABLES_KEY.LIST_CONTAINS] = {
    //     init: function () {
    //         this.appendDummyInput()
    //             .appendField(t?.blockly.blocks.list || 'list')
    //             .appendField(createListDropdown(), 'LIST')
    //             .appendField(t?.blockly.blocks.containsVar || 'contains');
    //         this.appendValueInput('ITEM')
    //             .setCheck(null);
    //         this.setOutput(true, 'Boolean');
    //         this.setColour(BLOCK_COLORS.VARIABLES);
    //         this.setTooltip(t?.blockly.blocks.listContainsTooltip || 'Check if a list contains an item');
    //     },
    // };

    // Blockly.Blocks[VARIABLES_KEY.SHOW_LIST] = {
    //     init: function () {
    //         this.appendDummyInput()
    //             .appendField(t?.blockly.blocks.show || 'show')
    //             .appendField(t?.blockly.blocks.list || 'list')
    //             .appendField(createListDropdown(), 'LIST');
    //         this.setPreviousStatement(true);
    //         this.setNextStatement(true);
    //         this.setColour(BLOCK_COLORS.VARIABLES);
    //         this.setTooltip(t?.blockly.blocks.showListTooltip || 'Show a list on the stage');
    //     },
    // };

    // Blockly.Blocks[VARIABLES_KEY.HIDE_LIST] = {
    //     init: function () {
    //         this.appendDummyInput()
    //             .appendField(t?.blockly.blocks.hide || 'hide')
    //             .appendField(t?.blockly.blocks.list || 'list')
    //             .appendField(createListDropdown(), 'LIST');
    //         this.setPreviousStatement(true);
    //         this.setNextStatement(true);
    //         this.setColour(BLOCK_COLORS.VARIABLES);
    //         this.setTooltip(t?.blockly.blocks.hideListTooltip || 'Hide a list from the stage');
    //     },
    // };
};
