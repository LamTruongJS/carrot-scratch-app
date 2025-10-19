import { javascriptGenerator } from 'blockly/javascript';
import { SOUND_KEY } from '../constants';
import { getSoundOptions } from '@/utils';

const ORDER_ATOMIC = (javascriptGenerator as any).ORDER_ATOMIC || 0;

export const defineSoundGenerators = () => {
  // Existing generators
  javascriptGenerator.forBlock[SOUND_KEY.PLAY] = () => {
    const soundName = getSoundOptions()[0][0];
    const soundUrl = getSoundOptions()[0][1];
    return `sprite.playSound('${soundName}','${soundUrl}');\n`;
  };

  javascriptGenerator.forBlock[SOUND_KEY.PLAY_UNTIL_DONE] = () => {
    const soundName = getSoundOptions()[0][0];
    const soundUrl = getSoundOptions()[0][1];
    return `await sprite.playSoundUntilDone('${soundName}','${soundUrl}');\n`;
  };

  javascriptGenerator.forBlock[SOUND_KEY.STOP_ALL_SOUNDS] = () => {
    return `sprite.stopAllSounds();\n`;
  };

  // New Volume Control Generators
  javascriptGenerator.forBlock[SOUND_KEY.CHANGE_VOLUME_BY] = (block: any) => {
    const value = javascriptGenerator.valueToCode(block, 'VALUE', ORDER_ATOMIC) || '10';
    return `sprite.changeVolumeBy(${value});\n`;
  };

  javascriptGenerator.forBlock[SOUND_KEY.SET_VOLUME_TO] = (block: any) => {
    const value = javascriptGenerator.valueToCode(block, 'VALUE', ORDER_ATOMIC) || '100';
    return `sprite.setVolumeTo(${value});\n`;
  };

  javascriptGenerator.forBlock[SOUND_KEY.GET_VOLUME] = () => {
    return [`{ type: '${SOUND_KEY.GET_VOLUME}' }`, ORDER_ATOMIC];
  };

  // Additional Audio Effects Generators
  javascriptGenerator.forBlock[SOUND_KEY.CHANGE_PITCH_BY] = (block: any) => {
    const value = javascriptGenerator.valueToCode(block, 'VALUE', ORDER_ATOMIC) || '1';
    return `sprite.changePitchBy(${value});\n`;
  };

  javascriptGenerator.forBlock[SOUND_KEY.SET_PITCH_TO] = (block: any) => {
    const value = javascriptGenerator.valueToCode(block, 'VALUE', ORDER_ATOMIC) || '0';
    return `sprite.setPitchTo(${value});\n`;
  };

  javascriptGenerator.forBlock[SOUND_KEY.CHANGE_PAN_BY] = (block: any) => {
    const value = javascriptGenerator.valueToCode(block, 'VALUE', ORDER_ATOMIC) || '10';
    return `sprite.changePanBy(${value});\n`;
  };

  javascriptGenerator.forBlock[SOUND_KEY.SET_PAN_TO] = (block: any) => {
    const value = javascriptGenerator.valueToCode(block, 'VALUE', ORDER_ATOMIC) || '0';
    return `sprite.setPanTo(${value});\n`;
  };
};
