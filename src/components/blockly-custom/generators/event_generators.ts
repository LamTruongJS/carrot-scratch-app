import { javascriptGenerator } from 'blockly/javascript';
import { EVENT_KEY } from './../constants';

export const defineEventGenerators = () => {
  javascriptGenerator.forBlock[EVENT_KEY.WHEN_FLAG_CLICKED] = (block) => {
    const code = javascriptGenerator.statementToCode(block, 'BODY');
    return `sprite.whenFlagClicked(async () => {\n${code}});\n`;
  };

  javascriptGenerator.forBlock[EVENT_KEY.WHEN_KEY_PRESSED] = (block, generator) => {
    const key = block.getFieldValue('KEY');
    const statements = generator.statementToCode(block, 'BODY') || '';
    const normalizedKey = key.toLowerCase();
    const indented = javascriptGenerator.prefixLines(statements, '  ');
    return `sprite.whenKeyPressed('${normalizedKey}', async () => {\n${indented}});\n`;
  };

  javascriptGenerator.forBlock[EVENT_KEY.WHEN_THIS_SPRITE_CLICKED] = (block) => {
    const code = javascriptGenerator.statementToCode(block, 'BODY');
    return `sprite.whenThisSpriteClicked(async () => {\n${code}});\n`;
  };

  javascriptGenerator.forBlock[EVENT_KEY.WHEN_BACKDROP_SWITCHES_TO] = (block) => {
    const name = block.getFieldValue('BACKDROP');
    const code = javascriptGenerator.statementToCode(block, 'BODY');
    return `sprite.whenBackdropSwitchesTo("${name}", async () => {\n${code}});\n`;
  };

  // ===== UPDATED: Now working event generators =====
  javascriptGenerator.forBlock[EVENT_KEY.WHEN_LOUDNESS_GREATER] = (block) => {
    const threshold = javascriptGenerator.valueToCode(block, 'LOUDNESS', 0) || '10';
    const code = javascriptGenerator.statementToCode(block, 'BODY');
    return `sprite.whenLoudnessGreaterThan(${threshold}, async () => {\n${code}});\n`;
  };

  javascriptGenerator.forBlock[EVENT_KEY.WHEN_RECEIVE] = (block) => {
    const message = javascriptGenerator.valueToCode(block, 'MESSAGE', 0) || '"message1"';
    const code = javascriptGenerator.statementToCode(block, 'BODY');
    return `sprite.whenMessageReceived(${message}, async () => {\n${code}});\n`;
  };

  javascriptGenerator.forBlock[EVENT_KEY.WHEN_BROADCAST] = (block) => {
    const message = javascriptGenerator.valueToCode(block, 'MESSAGE', 0) || '"message1"';
    return `await sprite.broadcast(${message});\n`;
  };

  javascriptGenerator.forBlock[EVENT_KEY.WHEN_BROADCAST_AND_WAIT] = (block) => {
    const message = javascriptGenerator.valueToCode(block, 'MESSAGE', 0) || '"message1"';
    return `await sprite.broadcastAndWait(${message});\n`;
  };
};
