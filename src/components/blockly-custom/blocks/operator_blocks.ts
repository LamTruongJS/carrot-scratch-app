import * as Blockly from 'blockly/core';
import { BLOCK_COLORS, OPERATOR_KEY } from '../constants';
import type { Translations } from '@/contexts/i18nContext';

export const defineOperatorBlocks = (t?: Translations) => {
  // Comparison blocks - Scratch style with inline inputs
  Blockly.Blocks[OPERATOR_KEY.EQUALS] = {
    init: function () {
      this.appendValueInput('A')
        .setCheck(['Number', 'String', 'Boolean'])
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.equals || '=');
      this.appendValueInput('B')
        .setCheck(['Number', 'String', 'Boolean'])
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Check if two values are equal');
    },
  };

  // Number input block - Scratch style
  Blockly.Blocks[OPERATOR_KEY.NUMBER_INPUT] = {
    init: function () {
      this.appendDummyInput()
        .appendField(new Blockly.FieldNumber(parseInt(t?.ui.defaultNumberValue || '0')), 'NUM');
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('A number value');
    },
  };

  // Math operator block - Scratch style with inline inputs
  Blockly.Blocks[OPERATOR_KEY.MATH_OPERATOR] = {
    init: function () {
      this.appendValueInput('A')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(
          new Blockly.FieldDropdown([
            ['+', 'ADD'],
            ['-', 'SUBTRACT'],
            ['×', 'MULTIPLY'],
            ['÷', 'DIVIDE'],
            ['^', 'POWER'],
          ]),
          'OP',
        );
      this.appendValueInput('B')
        .setCheck('Number')
      this.setInputsInline(true);
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Perform arithmetic operations');
    },
  };

  Blockly.Blocks[OPERATOR_KEY.GT] = {
    init: function () {
      this.appendValueInput('A')
        .setCheck(['Number', 'String'])
      this.appendDummyInput()
        .appendField('>');
      this.appendValueInput('B')
        .setCheck(['Number', 'String'])
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Check if first value is greater than second');
    },
  };

  Blockly.Blocks[OPERATOR_KEY.LT] = {
    init: function () {
      this.appendValueInput('A')
        .setCheck(['Number', 'String'])
      this.appendDummyInput()
        .appendField('<');
      this.appendValueInput('B')
        .setCheck(['Number', 'String'])
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Check if first value is less than second');
    },
  };

  // Logic blocks - Scratch style
  Blockly.Blocks[OPERATOR_KEY.AND] = {
    init: function () {
      this.appendValueInput('A')
        .setCheck('Boolean')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.and || 'and');
      this.appendValueInput('B')
        .setCheck('Boolean')
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Check if both conditions are true');
    },
  };

  Blockly.Blocks[OPERATOR_KEY.OR] = {
    init: function () {
      this.appendValueInput('A')
        .setCheck('Boolean')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.or || 'or');
      this.appendValueInput('B')
        .setCheck('Boolean')
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Check if either condition is true');
    },
  };

  Blockly.Blocks[OPERATOR_KEY.NOT] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.not || 'not');
      this.appendValueInput('A')
        .setCheck('Boolean')
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Check if condition is false');
    },
  };

  // // Toán học
  // Blockly.Blocks[OPERATOR_KEY.ADD] = {
  //   init: function () {
  //     this.appendValueInput('A');
  //     this.appendDummyInput().appendField('+');
  //     this.appendValueInput('B');
  //     this.setOutput(true, 'Number');
  //     this.setColour(BLOCK_COLORS.OPERATOR);
  //   },
  // };

  // Blockly.Blocks[OPERATOR_KEY.SUBTRACT] = {
  //   init: function () {
  //     this.appendValueInput('A');
  //     this.appendDummyInput().appendField('-');
  //     this.appendValueInput('B');
  //     this.setOutput(true, 'Number');
  //     this.setColour(BLOCK_COLORS.OPERATOR);
  //   },
  // };

  // Blockly.Blocks[OPERATOR_KEY.MULTIPLY] = {
  //   init: function () {
  //     this.appendValueInput('A');
  //     this.appendDummyInput().appendField('*');
  //     this.appendValueInput('B');
  //     this.setOutput(true, 'Number');
  //     this.setColour(BLOCK_COLORS.OPERATOR);
  //   },
  // };

  // Blockly.Blocks[OPERATOR_KEY.DIVIDE] = {
  //   init: function () {
  //     this.appendValueInput('A');
  //     this.appendDummyInput().appendField('/');
  //     this.appendValueInput('B');
  //     this.setOutput(true, 'Number');
  //     this.setColour(BLOCK_COLORS.OPERATOR);
  //   },
  // };

  // Modulo block - Scratch style
  Blockly.Blocks[OPERATOR_KEY.MOD] = {
    init: function () {
      this.appendValueInput('A')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.mod || 'mod');
      this.appendValueInput('B')
        .setCheck('Number')
      this.setInputsInline(true);
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Get remainder after division');
    },
  };

  // Random number block - Scratch style
  Blockly.Blocks[OPERATOR_KEY.RANDOM] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.pickRandom || 'pick random');
      this.appendValueInput('FROM')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.to || 'to');
      this.appendValueInput('TO')
        .setCheck('Number')
      this.setInputsInline(true);
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Pick a random number between two values');
    },
  };

  //   Blockly.Blocks[OPERATOR_KEY.abs'] = {
  //     init: function () {
  //       this.appendValueInput('NUM').appendField('abs');
  //       this.setOutput(true, 'Number');
  //       this.setColour(BLOCK_COLORS.OPERATOR);
  //     },
  //   };

  //   Blockly.Blocks[OPERATOR_KEY.sqrt'] = {
  //     init: function () {
  //       this.appendValueInput('NUM').appendField('sqrt');
  //       this.setOutput(true, 'Number');
  //       this.setColour(BLOCK_COLORS.OPERATOR);
  //     },
  //   };

  //   Blockly.Blocks[OPERATOR_KEY.floor'] = {
  //     init: function () {
  //       this.appendValueInput('NUM').appendField('floor');
  //       this.setOutput(true, 'Number');
  //       this.setColour(BLOCK_COLORS.OPERATOR);
  //     },
  //   };

  //   Blockly.Blocks[OPERATOR_KEY.ceil'] = {
  //     init: function () {
  //       this.appendValueInput('NUM').appendField('ceiling');
  //       this.setOutput(true, 'Number');
  //       this.setColour(BLOCK_COLORS.OPERATOR);
  //     },
  //   };

  //   Blockly.Blocks[OPERATOR_KEY.round'] = {
  //     init: function () {
  //       this.appendValueInput('NUM').appendField('round');
  //       this.setOutput(true, 'Number');
  //       this.setColour(BLOCK_COLORS.OPERATOR);
  //     },
  //   };

  // String blocks - Scratch style
  Blockly.Blocks[OPERATOR_KEY.JOIN] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.join || 'join');
      this.appendValueInput('A')
        .setCheck(['String', 'Number'])
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.and || 'and');
      this.appendValueInput('B')
        .setCheck(['String', 'Number'])
      this.setInputsInline(true);
      this.setOutput(true, 'String');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Join two strings together');
    },
  };

  Blockly.Blocks[OPERATOR_KEY.LETTER_OF] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.letterOf || 'letter');
      this.appendValueInput('LETTER')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.of || 'of');
      this.appendValueInput('TEXT')
        .setCheck('String')
      this.setInputsInline(true);
      this.setOutput(true, 'String');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Get letter at position in string');
    },
  };

  Blockly.Blocks[OPERATOR_KEY.LENGTH] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.lengthOf || 'length of');
      this.appendValueInput('TEXT')
        .setCheck('String')
      this.setInputsInline(true);
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Get length of string');
    },
  };

  // Additional comparison blocks - Scratch style
  Blockly.Blocks[OPERATOR_KEY.GTE] = {
    init: function () {
      this.appendValueInput('A')
        .setCheck(['Number', 'String'])
      this.appendDummyInput()
        .appendField('≥');
      this.appendValueInput('B')
        .setCheck(['Number', 'String'])
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Check if first value is greater than or equal to second');
    },
  };

  Blockly.Blocks[OPERATOR_KEY.LTE] = {
    init: function () {
      this.appendValueInput('A')
        .setCheck(['Number', 'String'])
      this.appendDummyInput()
        .appendField('≤');
      this.appendValueInput('B')
        .setCheck(['Number', 'String'])
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Check if first value is less than or equal to second');
    },
  };

  // String contains block - Scratch style
  Blockly.Blocks[OPERATOR_KEY.CONTAINS] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.contains || 'contains');
      this.appendValueInput('TEXT')
        .setCheck('String')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.and || '');
      this.appendValueInput('SUB')
        .setCheck('String')
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('Check if string contains substring');
    },
  };

  // Math function blocks - Scratch style
  const defineUnaryNumberBlock = (type: string, label: 'abs' | 'sqrt' | 'floor' | 'ceiling' | 'round', tooltip: string) => {
    Blockly.Blocks[type] = {
      init: function () {
        this.appendDummyInput()
          .appendField(t?.ui[label] || label);
        this.appendValueInput('NUM')
          .setCheck('Number');
        this.setInputsInline(true);
        this.setOutput(true, 'Number');
        this.setColour(BLOCK_COLORS.OPERATOR);
        this.setTooltip(tooltip);
      },
    } as any;
  };

  defineUnaryNumberBlock(OPERATOR_KEY.ABS, 'abs', 'Get absolute value');
  defineUnaryNumberBlock(OPERATOR_KEY.SQRT, 'sqrt', 'Get square root');
  defineUnaryNumberBlock(OPERATOR_KEY.FLOOR, 'floor', 'Round down to nearest integer');
  defineUnaryNumberBlock(OPERATOR_KEY.CEIL, 'ceiling', 'Round up to nearest integer');
  defineUnaryNumberBlock(OPERATOR_KEY.ROUND, 'round', 'Round to nearest integer');

  // Additional Scratch-style blocks
  // String input block
  Blockly.Blocks[OPERATOR_KEY.TEXT_INPUT] = {
    init: function () {
      this.appendDummyInput()
        .appendField(new Blockly.FieldTextInput(t?.ui.defaultHelloValue2 || ''), 'TEXT');
      this.setOutput(true, 'String');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('A text value');
    },
  };

  // True/False blocks
  Blockly.Blocks[OPERATOR_KEY.TRUE] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.ui.defaultTrueValue || 'true');
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('True value');
    },
  };

  Blockly.Blocks[OPERATOR_KEY.FALSE] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.ui.defaultFalseValue || 'false');
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.OPERATOR);
      this.setTooltip('False value');
    },
  };
};
