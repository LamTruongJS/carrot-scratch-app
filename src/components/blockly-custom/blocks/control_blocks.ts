import * as Blockly from 'blockly/core';
import { BLOCK_COLORS, CONTROL_KEY } from '../constants';
import type { Translations } from '@/contexts/i18nContext';

export const defineControlBlocks = (t?: Translations) => {
  Blockly.Blocks[CONTROL_KEY.WAIT] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.wait || 'wait');
      this.appendValueInput('SECS')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.seconds || 'seconds')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.CONTROL);
    },
  };

  Blockly.Blocks[CONTROL_KEY.REPEAT] = {
    init: function () {
      this.appendValueInput('TIMES')
        .setCheck('Number')
        .appendField(t?.blockly.blocks.repeat || 'repeat')
      this.appendStatementInput('BODY').setCheck(null);
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.CONTROL);
    },
  };

  Blockly.Blocks[CONTROL_KEY.FOREVER] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.forever || 'forever');
      this.appendStatementInput('BODY').setCheck(null);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.CONTROL);
    },
  };

  Blockly.Blocks[CONTROL_KEY.IF] = {
    init: function () {
      this.appendValueInput('CONDITION').setCheck('Boolean').appendField(t?.blockly.blocks.if || 'if');
      this.appendStatementInput('BODY').setCheck(null).appendField(t?.blockly.blocks.then || 'then');
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.CONTROL);
    },
  };

  Blockly.Blocks[CONTROL_KEY.IF_ELSE] = {
    init: function () {
      this.appendValueInput('CONDITION').setCheck('Boolean').appendField(t?.blockly.blocks.if || 'if');
      this.appendStatementInput('BODY').setCheck(null).appendField(t?.blockly.blocks.then || 'then');
      this.appendStatementInput('ELSE_BODY').setCheck(null).appendField(t?.blockly.blocks.else || 'else');
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.CONTROL);
    },
  };

  Blockly.Blocks[CONTROL_KEY.WAIT_UNTIL] = {
    init: function () {
      this.appendValueInput('CONDITION').setCheck('Boolean').appendField(t?.blockly.blocks.waitUntil || 'wait until');
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.CONTROL);
    },
  };

  Blockly.Blocks[CONTROL_KEY.REPEAT_UNTIL] = {
    init: function () {
      this.appendValueInput('CONDITION').setCheck('Boolean').appendField(t?.blockly.blocks.repeatUntil || 'repeat until');
      this.appendStatementInput('BODY').setCheck(null);
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.CONTROL);
    },
  };

  Blockly.Blocks[CONTROL_KEY.STOP] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.stop || 'stop')
        .appendField(new Blockly.FieldDropdown([
          [t?.blockly.blocks.stopAll || 'all', 'ALL'],
          [t?.blockly.blocks.stopThisScript || 'this script', 'THIS_SCRIPT'],
          [t?.blockly.blocks.stopOtherScripts || 'other scripts in sprite', 'OTHER_SCRIPTS']
        ]), 'STOP_OPTION');

      this.setPreviousStatement(true);
      this.setNextStatement(false);
      this.setColour(BLOCK_COLORS.CONTROL);
      this.setTooltip(t?.blockly.blocks.stopTooltip || 'Stop scripts');
    }
  };

};
