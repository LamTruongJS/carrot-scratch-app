import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import 'blockly/javascript';
import 'blockly/msg/en';
import { registerFieldAngle } from '@blockly/field-angle';
import { BLOCK_COLORS, MOTION_KEY } from '../constants';
import type { Translations } from '@/contexts/i18nContext';

registerFieldAngle();
export const defineMotionBlocks = (t?: Translations) => {
  Blockly.Blocks[MOTION_KEY.MOVE_STEP] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.move || 'move');
      this.appendValueInput('STEPS')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.steps || 'steps');
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.TURN_RIGHT] = {
    init: function () {
      this.appendDummyInput()
        .appendField(`${t?.blockly.blocks.turn || 'turn'} ↻`);
      this.appendValueInput('DEGREES')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.degrees || 'degrees');
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.TURN_LEFT] = {
    init: function () {
      this.appendDummyInput()
        .appendField(`${t?.blockly.blocks.turn || 'turn'} ↺`);
      this.appendValueInput('DEGREES')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.degrees || 'degrees');
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.GOTO_DROPDOWN] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.goTo || 'go to')
        .appendField(
          new Blockly.FieldDropdown([
            [t?.blockly.blocks.random || 'random position', 'random'],
            [t?.blockly.blocks.mousePointer || 'mouse-pointer', 'mouse-pointer'],
          ]),
          'TARGET',
        );
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.GOTO_XY] = {
    init: function () {
      this.appendDummyInput()
        .appendField(`${t?.blockly.blocks.goTo || 'go to'} ${t?.blockly.blocks.x || 'x'}:`);
      this.appendValueInput('X')
        .setCheck('Number')
      this.appendDummyInput()
        .appendField(`${t?.blockly.blocks.y || 'y'}:`);
      this.appendValueInput('Y')
        .setCheck('Number')
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.GLIDE_TO_DROPDOWN] = {
    init: function () {
      this.appendValueInput('SECS')
        .setCheck('Number')
        .appendField(t?.blockly.blocks.glide || 'glide');
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.secsTo || 'secs to')
        .appendField(
          new Blockly.FieldDropdown([
            [t?.blockly.blocks.random || 'random position', 'random'],
            [t?.blockly.blocks.mousePointer || 'mouse-pointer', 'mouse-pointer'],
          ]),
          'TARGET',
        );
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.GLIDE_TO_XY] = {
    init: function () {
      this.appendValueInput('SECS')
        .setCheck('Number')
        .appendField(t?.blockly.blocks.glide || 'glide');
      this.appendValueInput('X')
        .setCheck('Number')
        .appendField(t?.blockly.blocks.secsTo || 'secs to')
        .appendField(`${t?.blockly.blocks.x || 'x'}:`);
      this.appendValueInput('Y')
        .setCheck('Number')
        .appendField(`${t?.blockly.blocks.y || 'y'}:`);
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.POINT_IN_DIRECTION] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.pointInDirection || 'point in direction');
      this.appendValueInput('DIRECTION')
        .setCheck('Number')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.POINT_TO_WARDS] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.pointTowards || 'point towards')
        .appendField(
          new Blockly.FieldDropdown([
            [t?.blockly.blocks.mousePointer || 'mouse-pointer', 'mouse-pointer'],
            [t?.blockly.blocks.random || 'random position', 'random'],
          ]),
          'TARGET',
        );
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.CHANGE_X_BY] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.changeXBy || 'change x by');
      this.appendValueInput('DX')
        .setCheck('Number')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.SET_X] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.setXTo || 'set x to');
      this.appendValueInput('X')
        .setCheck('Number')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.CHANGE_Y_BY] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.changeYBy || 'change y by');
      this.appendValueInput('DY')
        .setCheck('Number')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.SET_Y] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.setYTo || 'set y to');
      this.appendValueInput('Y')
        .setCheck('Number')
      this.setInputsInline(true);
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.SET_ROTATION_STYLE] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.setRotationStyle || 'set rotation style')
        .appendField(
          new Blockly.FieldDropdown([
            [t?.blockly.blocks.leftRight || 'left-right', 'left-right'],
            [t?.blockly.blocks.dontRotate || "don't rotate", "don't rotate"],
            [t?.blockly.blocks.allAround || 'all around', 'all around'],
          ]),
          'STYLE',
        );
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };

  Blockly.Blocks[MOTION_KEY.IF_ON_EDGE_BOUNCE] = {
    init: function () {
      this.appendDummyInput()
        .appendField(t?.blockly.blocks.ifOnEdgeBounce || 'if on edge, bounce');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(BLOCK_COLORS.MOTION);
    },
  };
  // Reporters: x position, y position, direction
  Blockly.Blocks[MOTION_KEY.X_POSITION] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.xPosition || 'x position');
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.MOTION);
    },
  } as any;
  Blockly.Blocks[MOTION_KEY.Y_POSITION] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.yPosition || 'y position');
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.MOTION);
    },
  } as any;
  Blockly.Blocks[MOTION_KEY.DIRECTION] = {
    init: function () {
      this.appendDummyInput().appendField(t?.blockly.blocks.direction || 'direction');
      this.setOutput(true, 'Number');
      this.setColour(BLOCK_COLORS.MOTION);
    },
  } as any;
};
