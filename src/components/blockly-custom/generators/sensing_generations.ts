import { javascriptGenerator } from 'blockly/javascript';
import { SENSING_KEY } from '../constants';
const ORDER_ATOMIC = (javascriptGenerator as any).ORDER_ATOMIC || 0;

export const defineSensingGenerators = () => {
  javascriptGenerator.forBlock[SENSING_KEY.KEY_PRESS] = (block) => {
    const key = block.getFieldValue('KEY');
    return [`{ type: '${SENSING_KEY.KEY_PRESS}', key: '${key}' }`, ORDER_ATOMIC];
  };

  javascriptGenerator.forBlock[SENSING_KEY.MOUSE_DOWN] = () => {
    return [`{ type: '${SENSING_KEY.MOUSE_DOWN}' }`, ORDER_ATOMIC];
  };

  javascriptGenerator.forBlock[SENSING_KEY.MOUSE_X] = () => {
    return [`{ type: '${SENSING_KEY.MOUSE_X}' }`, ORDER_ATOMIC];
  };

  javascriptGenerator.forBlock[SENSING_KEY.MOUSE_Y] = () => {
    return [`{ type: '${SENSING_KEY.MOUSE_Y}' }`, ORDER_ATOMIC];
  };

  javascriptGenerator.forBlock[SENSING_KEY.TOUCH_OBJECT] = (block) => {
    const target = block.getFieldValue('TARGET');
    return [`{ type: '${SENSING_KEY.TOUCH_OBJECT}', target: '${target}' }`, ORDER_ATOMIC];
  };

  // Ask and wait
  javascriptGenerator.forBlock[SENSING_KEY.ASK_AND_WAIT] = (block) => {
    const q = javascriptGenerator.valueToCode(block, 'QUESTION', ORDER_ATOMIC) || '""';
    return `await sprite.askAndWait(${q});\n`;
  };

  // Answer reporter
  javascriptGenerator.forBlock[SENSING_KEY.ANSWER] = () => {
    return [`{ type: '${SENSING_KEY.ANSWER}' }`, ORDER_ATOMIC];
  };

  // Loudness reporter
  (javascriptGenerator.forBlock as any)['sensing_loudness'] = () => {
    return [`{ type: '${SENSING_KEY.LOUDNESS}' }`, ORDER_ATOMIC];
  };

  // Timer reporter
  javascriptGenerator.forBlock[SENSING_KEY.TIMER] = () => {
    return [`{ type: '${SENSING_KEY.TIMER}' }`, ORDER_ATOMIC];
  };

  // Reset timer
  javascriptGenerator.forBlock[SENSING_KEY.RESET_TIMER] = () => {
    return '// Reset timer command\n';
  };

  // Current [year/month/date/day/hour/minute/second]
  javascriptGenerator.forBlock[SENSING_KEY.CURRENT] = (block: any) => {
    const unit = block.getFieldValue('UNIT') || 'second';
    return [`{ type: '${SENSING_KEY.CURRENT}', unit: '${unit}' }`, ORDER_ATOMIC];
  };
};
