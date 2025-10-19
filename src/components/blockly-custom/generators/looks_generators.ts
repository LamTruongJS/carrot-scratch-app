import { javascriptGenerator } from 'blockly/javascript';
import { LOOKS_KEY } from '../constants';

const ORDER_ATOMIC = (javascriptGenerator as any).ORDER_ATOMIC || 0;

export const defineLooksGenerators = () => {
  javascriptGenerator.forBlock[LOOKS_KEY.SAY_FOR_SECONDS] = function (block) {
    const text = javascriptGenerator.valueToCode(block, 'TEXT', 0) || '"Hello!"';
    const secs = javascriptGenerator.valueToCode(block, 'SECS', 0) || '2';
    return `await sprite.sayForSecs(${text}, ${secs});\n`;
  };

  javascriptGenerator.forBlock[LOOKS_KEY.SAY] = function (block) {
    const text = javascriptGenerator.valueToCode(block, 'TEXT', 0) || '"Hello!"';
    return `sprite.say(${text});\n`;
  };

  javascriptGenerator.forBlock[LOOKS_KEY.THINK_FOR_SECONDS] = function (block) {
    const text = javascriptGenerator.valueToCode(block, 'TEXT', 0) || '"Hmm..."';
    const secs = javascriptGenerator.valueToCode(block, 'SECS', 0) || '2';
    return `await sprite.thinkForSecs(${text}, ${secs});\n`;
  };

  javascriptGenerator.forBlock[LOOKS_KEY.THINK] = function (block) {
    const text = javascriptGenerator.valueToCode(block, 'TEXT', 0) || '"Hmm..."';
    return `sprite.think(${text});\n`;
  };

  javascriptGenerator.forBlock[LOOKS_KEY.SWITCH_COSTUME_TO] = function (block) {
    const costume = block.getFieldValue('COSTUME') || '';
    return `sprite.switchCostumeTo("${costume}");\n`;
  };

  javascriptGenerator.forBlock[LOOKS_KEY.NEXT_COSTUME] = function () {
    return `sprite.nextCostume();\n`;
  };

  javascriptGenerator.forBlock[LOOKS_KEY.SWITCH_BACK_DROP_TO] = function (block) {
    const backdrop = block.getFieldValue('BACKDROP') || '';
    return `sprite.switchBackdropTo("${backdrop}");\n`;
  };

  javascriptGenerator.forBlock[LOOKS_KEY.NEXT_BACKDROP] = function () {
    return `sprite.nextBackdrop();\n`;
  };

  javascriptGenerator.forBlock[LOOKS_KEY.CHANGE_SIZE_BY] = function (block) {
    const size = javascriptGenerator.valueToCode(block, 'SIZE', 0) || '10';
    return `sprite.changeSizeBy(${size});\n`;
  };

  javascriptGenerator.forBlock[LOOKS_KEY.SET_SIZE_TO] = function (block) {
    const size = javascriptGenerator.valueToCode(block, 'SIZE', 0) || '100';
    return `sprite.setSizeTo(${size});\n`;
  };

  javascriptGenerator.forBlock[LOOKS_KEY.SHOW] = function () {
    return `sprite.show();\n`;
  };

  javascriptGenerator.forBlock[LOOKS_KEY.HIDE] = function () {
    return `sprite.hide();\n`;
  };

  (javascriptGenerator.forBlock as any)['looks_size'] = () => {
    return [`{ type: '${LOOKS_KEY.SIZE}' }`, ORDER_ATOMIC];
  };
};
