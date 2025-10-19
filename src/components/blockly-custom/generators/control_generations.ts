import { javascriptGenerator } from 'blockly/javascript';
import { CONTROL_KEY } from './../constants';

const ORDER_ATOMIC = (javascriptGenerator as any).ORDER_ATOMIC || 0;

export const defineControlGenerators = () => {
  const getFieldValue = (block: any, name: string, fallback: string | number) =>
    block.getFieldValue(name) ?? fallback;

  const getValueCode = (block: any, name: string, order = ORDER_ATOMIC, fallback = '') =>
    javascriptGenerator.valueToCode(block, name, order) || fallback;

  const getStatementCode = (block: any, name: string) =>
    javascriptGenerator.statementToCode(block, name)?.trim() || '';

  const ensureNumeric = (val: any, fallback: number): number => {
    const parsed = parseFloat(val);
    return isNaN(parsed) ? fallback : parsed;
  };

  // WAIT
  javascriptGenerator.forBlock[CONTROL_KEY.WAIT] = (block) => {
    const secsValue = getValueCode(block, 'SECS') || getFieldValue(block, 'SECS', '1');
    const secs = ensureNumeric(secsValue, 1);
    return `await sprite.wait(${secs});\n`;
  };

  // REPEAT
  javascriptGenerator.forBlock[CONTROL_KEY.REPEAT] = (block) => {
    const times = ensureNumeric(getValueCode(block, 'TIMES') || '10', 10);
    const body = getStatementCode(block, 'BODY');
    return `for (let i = 0; i < ${times}; i++) {\n${body || ''}\n  await sprite.yield();\n}\n`;
  };

  // FOREVER
  javascriptGenerator.forBlock[CONTROL_KEY.FOREVER] = (block) => {
    const body = getStatementCode(block, 'BODY');
    return `while (true) {\n${body || ''}\n  await sprite.yield();\n}\n`;
  };

  // IF
  javascriptGenerator.forBlock[CONTROL_KEY.IF] = (block) => {
    const condition = getValueCode(block, 'CONDITION', ORDER_ATOMIC, 'false');
    const body = getStatementCode(block, 'BODY');
    return `if (${condition}) {\n${body}\n}\n`;
  };

  // IF_ELSE
  javascriptGenerator.forBlock[CONTROL_KEY.IF_ELSE] = (block) => {
    const condition = getValueCode(block, 'CONDITION', ORDER_ATOMIC, 'false');
    const ifBody = getStatementCode(block, 'BODY');
    const elseBody = getStatementCode(block, 'ELSE_BODY');
    return `if (${condition}) {\n${ifBody}\n} else {\n${elseBody}\n}\n`;
  };

  // WAIT UNTIL
  javascriptGenerator.forBlock[CONTROL_KEY.WAIT_UNTIL] = (block) => {
    const condition = getValueCode(block, 'CONDITION', ORDER_ATOMIC, 'false');
    return `while (!(${condition})) {\n  await sprite.yield();\n}\n`;
  };

  // REPEAT UNTIL
  javascriptGenerator.forBlock[CONTROL_KEY.REPEAT_UNTIL] = (block) => {
    const condition = getValueCode(block, 'CONDITION', ORDER_ATOMIC, 'false');
    const body = getStatementCode(block, 'BODY');
    return `while (!(${condition})) {\n${body}\n  await sprite.yield();\n}\n`;
  };

  // STOP
  javascriptGenerator.forBlock[CONTROL_KEY.STOP] = (block) => {
    const stopOption = block.getFieldValue('STOP_OPTION') || 'ALL';
    return `await sprite.stop("${stopOption}");\n`;
  };
};
