import { javascriptGenerator } from 'blockly/javascript';
import { MOTION_KEY } from '../constants';

const ORDER_ATOMIC = (javascriptGenerator as any).ORDER_ATOMIC || 0;

export const defineMotionGenerators = () => {
  javascriptGenerator.forBlock[MOTION_KEY.MOVE_STEP] = (block) => {
    const steps = javascriptGenerator.valueToCode(block, 'STEPS', ORDER_ATOMIC) || '10';
    return `sprite.move(${steps});\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.TURN_RIGHT] = (block) => {
    const degrees = javascriptGenerator.valueToCode(block, 'DEGREES', ORDER_ATOMIC) || '15';
    return `sprite.turnRight(${degrees});\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.TURN_LEFT] = (block) => {
    const degrees = javascriptGenerator.valueToCode(block, 'DEGREES', ORDER_ATOMIC) || '15';
    return `sprite.turnLeft(${degrees});\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.GOTO_DROPDOWN] = (block) => {
    const target = block.getFieldValue('TARGET');
    return `sprite.goTo("${target}");\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.GOTO_XY] = (block) => {
    const x = javascriptGenerator.valueToCode(block, 'X', ORDER_ATOMIC) || '0';
    const y = javascriptGenerator.valueToCode(block, 'Y', ORDER_ATOMIC) || '0';
    return `sprite.goToXY(${x}, ${y});\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.GLIDE_TO_DROPDOWN] = (block) => {
    const secs = javascriptGenerator.valueToCode(block, 'SECS', ORDER_ATOMIC) || '1';
    const target = block.getFieldValue('TARGET');
    return `sprite.glideTo("${target}", ${secs});\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.GLIDE_TO_XY] = (block) => {
    const secs = javascriptGenerator.valueToCode(block, 'SECS', ORDER_ATOMIC) || '1';
    const x = javascriptGenerator.valueToCode(block, 'X', ORDER_ATOMIC) || '0';
    const y = javascriptGenerator.valueToCode(block, 'Y', ORDER_ATOMIC) || '0';
    return `sprite.glideToXY(${x}, ${y}, ${secs});\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.POINT_IN_DIRECTION] = (block) => {
    const direction = javascriptGenerator.valueToCode(block, 'DIRECTION', ORDER_ATOMIC) || '90';
    return `sprite.pointInDirection(${direction});\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.POINT_TO_WARDS] = (block) => {
    const target = block.getFieldValue('TARGET');
    return `sprite.pointTowards("${target}");\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.CHANGE_X_BY] = (block) => {
    const dx = javascriptGenerator.valueToCode(block, 'DX', ORDER_ATOMIC) || '10';
    return `sprite.changeXBy(${dx});\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.SET_X] = (block) => {
    const x = javascriptGenerator.valueToCode(block, 'X', ORDER_ATOMIC) || '0';
    return `sprite.setX(${x});\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.CHANGE_Y_BY] = (block) => {
    const dy = javascriptGenerator.valueToCode(block, 'DY', ORDER_ATOMIC) || '10';
    return `sprite.changeYBy(${dy});\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.SET_Y] = (block) => {
    const y = javascriptGenerator.valueToCode(block, 'Y', ORDER_ATOMIC) || '0';
    return `sprite.setY(${y});\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.SET_ROTATION_STYLE] = (block) => {
    const style = block.getFieldValue('STYLE');
    return `sprite.setRotationStyle("${style}");\n`;
  };

  javascriptGenerator.forBlock[MOTION_KEY.IF_ON_EDGE_BOUNCE] = () => {
    return `sprite.ifOnEdgeBounce();\n`;
  };

  // Reporters
  javascriptGenerator.forBlock[MOTION_KEY.X_POSITION] = () => {
    return [`{ type: '${MOTION_KEY.X_POSITION}' }`, ORDER_ATOMIC];
  };

  javascriptGenerator.forBlock[MOTION_KEY.Y_POSITION] = () => {
    return [`{ type: '${MOTION_KEY.Y_POSITION}' }`, ORDER_ATOMIC];
  };

  javascriptGenerator.forBlock[MOTION_KEY.DIRECTION] = () => {
    return [`{ type: '${MOTION_KEY.DIRECTION}' }`, ORDER_ATOMIC];
  };
};
