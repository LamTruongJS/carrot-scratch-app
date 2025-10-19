import { javascriptGenerator } from 'blockly/javascript';
import { VARIABLES_KEY } from '../constants';

const ORDER_ATOMIC = (javascriptGenerator as any).ORDER_ATOMIC || 0;

export const defineVariablesGenerators = () => {
    // Make a Variable generator - this will trigger the dialog
    javascriptGenerator.forBlock[VARIABLES_KEY.MAKE_VARIABLE] = () => {
        // This block doesn't generate code, it just triggers the dialog
        return '';
    };

    // // Make a List generator - this will trigger the dialog
    // javascriptGenerator.forBlock[VARIABLES_KEY.MAKE_LIST] = () => {
    //     // This block doesn't generate code, it just triggers the dialog
    //     return '';
    // };

    // Set variable generator
    javascriptGenerator.forBlock[VARIABLES_KEY.SET_VARIABLE] = (block) => {
        const variable = block.getFieldValue('VAR');
        const value = javascriptGenerator.valueToCode(block, 'VALUE', ORDER_ATOMIC) || '0';
        return `sprite.setVariable("${variable}", ${value});\n`;
    };

    // Change variable generator
    javascriptGenerator.forBlock[VARIABLES_KEY.CHANGE_VARIABLE] = (block) => {
        const variable = block.getFieldValue('VAR');
        const value = javascriptGenerator.valueToCode(block, 'VALUE', ORDER_ATOMIC) || '1';
        return `sprite.changeVariable("${variable}", ${value});\n`;
    };

    // Show variable generator
    javascriptGenerator.forBlock[VARIABLES_KEY.SHOW_VARIABLE] = (block) => {
        const variable = block.getFieldValue('VAR');
        return `sprite.showVariable("${variable}");\n`;
    };

    // Hide variable generator
    javascriptGenerator.forBlock[VARIABLES_KEY.HIDE_VARIABLE] = (block) => {
        const variable = block.getFieldValue('VAR');
        return `sprite.hideVariable("${variable}");\n`;
    };

    // Get variable value generator
    javascriptGenerator.forBlock[VARIABLES_KEY.VARIABLE_VALUE] = (block) => {
        const variable = block.getFieldValue('VAR');
        return [`sprite.getVariable("${variable}")`, ORDER_ATOMIC];
    };


    // // List generators
    // javascriptGenerator.forBlock[VARIABLES_KEY.LIST_ADD] = (block) => {
    //     const list = block.getFieldValue('LIST');
    //     const item = javascriptGenerator.valueToCode(block, 'ITEM', ORDER_ATOMIC) || '""';
    //     return `sprite.addToList("${list}", ${item});\n`;
    // };

    // javascriptGenerator.forBlock[VARIABLES_KEY.LIST_DELETE] = (block) => {
    //     const list = block.getFieldValue('LIST');
    //     const index = block.getFieldValue('INDEX');
    //     return `sprite.deleteFromList("${list}", "${index}");\n`;
    // };

    // javascriptGenerator.forBlock[VARIABLES_KEY.LIST_INSERT] = (block) => {
    //     const list = block.getFieldValue('LIST');
    //     const index = javascriptGenerator.valueToCode(block, 'INDEX', ORDER_ATOMIC) || '1';
    //     const item = javascriptGenerator.valueToCode(block, 'ITEM', ORDER_ATOMIC) || '""';
    //     return `sprite.insertToList("${list}", ${index}, ${item});\n`;
    // };

    // javascriptGenerator.forBlock[VARIABLES_KEY.LIST_REPLACE] = (block) => {
    //     const list = block.getFieldValue('LIST');
    //     const index = block.getFieldValue('INDEX');
    //     const item = javascriptGenerator.valueToCode(block, 'ITEM', ORDER_ATOMIC) || '""';
    //     return `sprite.replaceInList("${list}", "${index}", ${item});\n`;
    // };

    // javascriptGenerator.forBlock[VARIABLES_KEY.LIST_ITEM] = (block) => {
    //     const list = block.getFieldValue('LIST');
    //     const index = block.getFieldValue('INDEX');
    //     return [`sprite.getItemFromList("${list}", "${index}")`, ORDER_ATOMIC];
    // };

    // javascriptGenerator.forBlock[VARIABLES_KEY.LIST_LENGTH] = (block) => {
    //     const list = block.getFieldValue('LIST');
    //     return [`sprite.getListLength("${list}")`, ORDER_ATOMIC];
    // };

    // javascriptGenerator.forBlock[VARIABLES_KEY.LIST_CONTAINS] = (block) => {
    //     const list = block.getFieldValue('LIST');
    //     const item = javascriptGenerator.valueToCode(block, 'ITEM', ORDER_ATOMIC) || '""';
    //     return [`sprite.listContains("${list}", ${item})`, ORDER_ATOMIC];
    // };

    // javascriptGenerator.forBlock[VARIABLES_KEY.SHOW_LIST] = (block) => {
    //     const list = block.getFieldValue('LIST');
    //     return `sprite.showList("${list}");\n`;
    // };

    // javascriptGenerator.forBlock[VARIABLES_KEY.HIDE_LIST] = (block) => {
    //     const list = block.getFieldValue('LIST');
    //     return `sprite.hideList("${list}");\n`;
    // };
};

// Function to add generator for dynamic variable blocks
export const addVariableBlockGenerator = (variableName: string) => {
    const blockType = `variable_${variableName.replace(/[^a-zA-Z0-9]/g, '_')}`;

    // Add generator for the dynamic variable block
    javascriptGenerator.forBlock[blockType] = () => {
        return [`sprite.getVariable("${variableName}")`, ORDER_ATOMIC];
    };
};