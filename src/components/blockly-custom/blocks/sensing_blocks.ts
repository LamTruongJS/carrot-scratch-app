import * as Blockly from 'blockly';
import { BLOCK_COLORS, SENSING_KEY } from '../constants';
import { getSpriteOptions } from '@/utils';
import type { Translations } from '@/contexts/i18nContext';


export const defineSensingBlocks = (t?: Translations) => {
  Blockly.Blocks[SENSING_KEY.KEY_PRESS] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.key || 'key')
        .appendField(
          new Blockly.FieldDropdown([
            ['space', ' '],
            ['up arrow', 'ArrowUp'],
            ['down arrow', 'ArrowDown'],
            ['left arrow', 'ArrowLeft'],
            ['right arrow', 'ArrowRight'],
            ['a', 'a'],
            ['b', 'b'],
            ['any', 'any'],
          ]),
          'KEY',
        )
        .appendField(t?.blockly.blocks.keyPressedSensing || 'pressed?');
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.SENSING);
      this.setHelpUrl('');
    },
  };

  Blockly.Blocks[SENSING_KEY.TOUCH_OBJECT] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.touching || 'touching')
        .appendField(
          new Blockly.FieldDropdown(getSpriteOptions),
          'TARGET',
        );
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.SENSING);
      this.setTooltip('Check if sprite is touching mouse pointer, edge, or another sprite');
    },
    onchange: function () {
      // This will be called when the block is created or changed
      // The dropdown will be updated by the workspace updateTouchingBlockDropdown function
    },
  };

  Blockly.Blocks[SENSING_KEY.MOUSE_DOWN] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.mouseDown || 'mouse down?');
      this.setOutput(true, 'Boolean');
      this.setColour(BLOCK_COLORS.SENSING);
    },
  };

  Blockly.Blocks[SENSING_KEY.MOUSE_X] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.mouseX || 'mouse x');
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.SENSING);
    },
  };

  Blockly.Blocks[SENSING_KEY.MOUSE_Y] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.mouseY || 'mouse y');
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.SENSING);
    },
  };

  // Ask and wait
  Blockly.Blocks[SENSING_KEY.ASK_AND_WAIT] = {
    init: function () {
      this.appendValueInput('QUESTION')
        .appendField((t as any)?.blockly?.blocks?.ask || 'ask')
      this.appendDummyInput().appendField(t?.blockly.blocks.andWait || 'and wait');
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.SENSING);
    },
  };

  // Answer reporter
  Blockly.Blocks[SENSING_KEY.ANSWER] = {
    init: function () {
      this.appendDummyInput()
        .appendField((t as any)?.blockly?.blocks?.answer || 'answer');
      this.setOutput(true, 'String');
      this.setColour(BLOCK_COLORS.SENSING);
      this.setTooltip('Get the last answer from ask and wait');
    }
  };

  Blockly.Blocks[SENSING_KEY.LOUDNESS] = {
    init: function () {
      this.appendDummyInput()
        .appendField((t as any)?.blockly?.blocks?.loudness || 'loudness');
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.SENSING);
      this.setTooltip('Get the current loudness level');
    },
  };

  Blockly.Blocks[SENSING_KEY.TIMER] = {
    init: function () {
      this.appendDummyInput()
        .appendField((t as any)?.blockly?.blocks?.timer || 'timer');
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.SENSING);
      this.setTooltip('Get the current timer value');
    },
  };

  Blockly.Blocks[SENSING_KEY.RESET_TIMER] = {
    init: function () {
      this.appendDummyInput()
        .appendField((t as any)?.blockly?.blocks?.resetTimer || 'reset timer');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.SENSING);
      this.setTooltip('Reset the timer to 0');
    },
  };

  Blockly.Blocks[SENSING_KEY.CURRENT] = {
    init: function () {
      this.appendDummyInput()
        .appendField((t as any)?.blockly?.blocks?.current || 'current')
        .appendField(
          new (Blockly as any).FieldDropdown([
            ['year', 'year'],
            ['month', 'month'],
            ['date', 'date'],
            ['day of week', 'dayofweek'],
            ['hour', 'hour'],
            ['minute', 'minute'],
            ['second', 'second'],
          ]),
          'UNIT',
        );
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.SENSING);
      this.setTooltip('Get current date/time information');
    },
  };
};
