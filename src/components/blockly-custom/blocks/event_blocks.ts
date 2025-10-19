import * as Blockly from 'blockly/core';
import { BLOCK_COLORS, EVENT_KEY, KEY_OPTIONS } from '../constants';
import { getBackdropOptions } from '@/utils';
import type { Translations } from '@/contexts/i18nContext';

export const defineEventBlocks = (t?: Translations) => {
  // When Flag Clicked
  Blockly.Blocks[EVENT_KEY.WHEN_FLAG_CLICKED] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.whenFlagClicked || 'when flag clicked');
      this.appendStatementInput('BODY').setCheck(null);
      this.setColour(BLOCK_COLORS.EVENTS);
      this.setTooltip('When the green flag is clicked, run the attached blocks.');
      this.setHelpUrl('');
    },
  };

  // When Key Pressed
  Blockly.Blocks[EVENT_KEY.WHEN_KEY_PRESSED] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.when || 'when')
        .appendField(new Blockly.FieldDropdown(KEY_OPTIONS), 'KEY')
        .appendField(t?.blockly.blocks.keyPressed || 'key pressed');
      this.appendStatementInput('BODY').setCheck(null);
      this.setColour(BLOCK_COLORS.EVENTS);
      this.setTooltip('When the specified key is pressed, run the attached blocks.');
      this.setHelpUrl('');
    },
  };

  // When This Sprite Clicked
  Blockly.Blocks[EVENT_KEY.WHEN_THIS_SPRITE_CLICKED] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.whenThisSpriteClicked || 'when this sprite clicked');
      this.appendStatementInput('BODY').setCheck(null);
      this.setColour(BLOCK_COLORS.EVENTS);
      this.setTooltip('When this sprite is clicked, run the attached blocks.');
      this.setHelpUrl('');
    },
  };

  // When Backdrop Switches To
  Blockly.Blocks[EVENT_KEY.WHEN_BACKDROP_SWITCHES_TO] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.whenBackdropSwitchesTo || 'when backdrop switches to')
        .appendField(new Blockly.FieldDropdown(getBackdropOptions), 'BACKDROP');
      this.appendStatementInput('BODY').setCheck(null);
      this.setColour(BLOCK_COLORS.EVENTS);
      this.setTooltip('When the backdrop switches to the specified one, run the attached blocks.');
      this.setHelpUrl('');
    },
  };

  // When Loudness Greater Than
  Blockly.Blocks[EVENT_KEY.WHEN_LOUDNESS_GREATER] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.whenLoudnessGreater || 'when loudness >');
      this.appendValueInput('LOUDNESS')
        .setCheck('Number')
      this.appendStatementInput('BODY').setCheck(null);
      this.setInputsInline(true);
      this.setColour(BLOCK_COLORS.EVENTS);
      this.setTooltip('When the loudness exceeds the specified value, run the attached blocks.');
      this.setHelpUrl('');
    },
  };

  // When I Receive
  Blockly.Blocks[EVENT_KEY.WHEN_RECEIVE] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.whenIReceive || 'when I receive');
      this.appendValueInput('MESSAGE')
        .setCheck(['String', 'Number'])
      this.appendStatementInput('BODY').setCheck(null);
      this.setInputsInline(true);
      this.setColour(BLOCK_COLORS.EVENTS);
      this.setTooltip('When the specified message is received, run the attached blocks.');
      this.setHelpUrl('');
    },
  };

  // Broadcast
  Blockly.Blocks[EVENT_KEY.WHEN_BROADCAST] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.broadcast || 'broadcast');
      this.appendValueInput('MESSAGE')
        .setCheck(['String', 'Number'])
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(BLOCK_COLORS.EVENTS);
      this.setTooltip('Broadcast a message to trigger other blocks.');
      this.setHelpUrl('');
    },
  };

  // Broadcast and Wait
  Blockly.Blocks[EVENT_KEY.WHEN_BROADCAST_AND_WAIT] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.broadcast || 'broadcast');
      this.appendValueInput('MESSAGE')
        .setCheck(['String', 'Number'])
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.andWait || 'and wait');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(BLOCK_COLORS.EVENTS);
      this.setTooltip('Broadcast a message and wait for all receivers to complete.');
      this.setHelpUrl('');
    },
  };
};
