import * as Blockly from 'blockly/core';
import { BLOCK_COLORS, LOOKS_KEY } from '../constants';
import { getBackdropOptions, getCostumeOptions } from '@/utils';
import type { Translations } from '@/contexts/i18nContext';

export const defineLooksBlocks = (t?: Translations) => {
  Blockly.Blocks[LOOKS_KEY.SAY_FOR_SECONDS] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.say || 'say');
      this.appendValueInput('TEXT')
        .setCheck(['String', 'Number'])
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.for || 'for');
      this.appendValueInput('SECS')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.seconds || 'seconds')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  Blockly.Blocks[LOOKS_KEY.SAY] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.say || 'say');
      this.appendValueInput('TEXT')
        .setCheck(['String', 'Number'])
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  Blockly.Blocks[LOOKS_KEY.THINK_FOR_SECONDS] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.think || 'think');
      this.appendValueInput('TEXT')
        .setCheck(['String', 'Number'])
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.for || 'for');
      this.appendValueInput('SECS')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.seconds || 'seconds')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  Blockly.Blocks[LOOKS_KEY.THINK] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.think || 'think');
      this.appendValueInput('TEXT')
        .setCheck(['String', 'Number'])
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  Blockly.Blocks[LOOKS_KEY.SWITCH_COSTUME_TO] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.switchCostumeTo || 'switch costume to')
        .appendField(new Blockly.FieldDropdown(getCostumeOptions), 'COSTUME');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  Blockly.Blocks[LOOKS_KEY.NEXT_COSTUME] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.nextCostume || 'next costume');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  Blockly.Blocks[LOOKS_KEY.SWITCH_BACK_DROP_TO] = {
    init: function () {
      const dropdownOptions = getBackdropOptions().concat([
        [t?.blockly.blocks.nextBackdrop || 'next backdrop', 'next'],
        [t?.blockly.blocks.previousBackdrop || 'previous backdrop', 'previous'],
        [t?.blockly.blocks.randomBackdrop || 'random backdrop', 'random'],
      ]);

      this.appendDummyInput()
        .appendField(t?.blockly.blocks.switchBackdropTo || 'switch backdrop to')
        .appendField(new Blockly.FieldDropdown(dropdownOptions), 'BACKDROP');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  Blockly.Blocks[LOOKS_KEY.NEXT_BACKDROP] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.nextBackdrop || 'next backdrop');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  Blockly.Blocks[LOOKS_KEY.CHANGE_SIZE_BY] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.changeSizeBy || 'change size by');
      this.appendValueInput('SIZE')
        .setCheck('Number')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  Blockly.Blocks[LOOKS_KEY.SET_SIZE_TO] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.setSizeTo || 'set size to');
      this.appendValueInput('SIZE')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.percent || '%')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  Blockly.Blocks[LOOKS_KEY.SHOW] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.show || 'show');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  Blockly.Blocks[LOOKS_KEY.HIDE] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.hide || 'hide');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };

  (Blockly.Blocks as any)['looks_size'] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.size || 'size');
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.LOOKS);
    },
  };
};
