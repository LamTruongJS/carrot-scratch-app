import * as Blockly from 'blockly';
import { BLOCK_COLORS, SOUND_KEY } from '../constants';
import { getSoundOptions } from '@/utils';
import type { Translations } from '@/contexts/i18nContext';

export const defineSoundBlocks = (t?: Translations) => {
  // Existing blocks
  Blockly.Blocks[SOUND_KEY.PLAY] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.playSound || 'play sound')
        .appendField(new Blockly.FieldDropdown(getSoundOptions), 'SOUND');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.SOUND);
      this.setTooltip('Play a sound');
    },
  };

  Blockly.Blocks[SOUND_KEY.PLAY_UNTIL_DONE] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.playSound || 'play sound')
        .appendField(new Blockly.FieldDropdown(getSoundOptions), 'SOUND')
        .appendField(t?.blockly.blocks.untilDone || 'until done');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.SOUND);
      this.setTooltip('Play a sound and wait until it finishes');
    },
  };

  Blockly.Blocks[SOUND_KEY.STOP_ALL_SOUNDS] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.stopAllSounds || 'stop all sounds');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.SOUND);
      this.setTooltip('Stop all currently playing sounds');
    },
  };

  // New Volume Control Blocks
  Blockly.Blocks[SOUND_KEY.CHANGE_VOLUME_BY] = {
    init: function () {
      this.appendValueInput('VALUE')
        .setCheck('Number')
        .appendField(t?.blockly.blocks.changeVolumeBy || 'change volume by')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.SOUND);
      this.setTooltip('Change the volume by the specified amount (-100 to 100)');
    },
  };

  Blockly.Blocks[SOUND_KEY.SET_VOLUME_TO] = {
    init: function () {
      this.appendValueInput('VALUE')
        .setCheck('Number')
        .appendField(t?.blockly.blocks.setVolumeTo || 'set volume to')
      this.appendDummyInput().appendField(t?.blockly.blocks.percent || '%');
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.SOUND);
      this.setTooltip('Set the volume to a specific value (0 to 100)');
    },
  };

  Blockly.Blocks[SOUND_KEY.GET_VOLUME] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.volume || 'volume');
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.SOUND);
      this.setTooltip('Get the current volume (0 to 100)');
    },
  };

  // Additional Audio Effects
  Blockly.Blocks[SOUND_KEY.CHANGE_PITCH_BY] = {
    init: function () {
      this.appendValueInput('VALUE')
        .setCheck('Number')
        .appendField(t?.blockly.blocks.changePitchBy || 'change pitch by')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.SOUND);
      this.setTooltip('Change the pitch by the specified amount in semitones');
    },
  };

  Blockly.Blocks[SOUND_KEY.SET_PITCH_TO] = {
    init: function () {
      this.appendValueInput('VALUE')
        .setCheck('Number')
        .appendField(t?.blockly.blocks.setPitchTo || 'set pitch to')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.SOUND);
      this.setTooltip('Set the pitch to a specific value in semitones');
    },
  };

  Blockly.Blocks[SOUND_KEY.CHANGE_PAN_BY] = {
    init: function () {
      this.appendValueInput('VALUE')
        .setCheck('Number')
        .appendField(t?.blockly.blocks.changePanBy || 'change pan left/right by')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.SOUND);
      this.setTooltip('Change the stereo pan (-100 left to 100 right)');
    },
  };

  Blockly.Blocks[SOUND_KEY.SET_PAN_TO] = {
    init: function () {
      this.appendValueInput('VALUE')
        .setCheck('Number')
        .appendField(t?.blockly.blocks.setPanTo || 'set pan left/right to')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.SOUND);
      this.setTooltip('Set the stereo pan to a specific value (-100 left to 100 right)');
    },
  };
};
