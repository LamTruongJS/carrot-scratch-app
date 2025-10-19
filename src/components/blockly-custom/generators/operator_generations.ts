import { javascriptGenerator, Order } from 'blockly/javascript';
import { Block } from 'blockly/core';
import { OPERATOR_KEY } from '../constants';

export const defineOperatorGenerators = () => {
  const gen = javascriptGenerator;

  // Helper function: Lấy giá trị đầu vào, fallback nếu không có
  const value = (block: Block, input: string, fallback = '0'): string =>
    gen.valueToCode(block, input, Order.ATOMIC) || fallback;

  const str = (block: Block, input: string, fallback = '""'): string =>
    gen.valueToCode(block, input, Order.ATOMIC) || fallback;

  // ===== Toán học =====
  gen.forBlock[OPERATOR_KEY.NUMBER_INPUT] = (block: Block): [string, number] => {
    const num = block.getFieldValue('NUM') || '0';
    return [num, Order.ATOMIC];
  };

  gen.forBlock[OPERATOR_KEY.MATH_OPERATOR] = (block: Block): [string, number] => {
    const a = gen.valueToCode(block, 'A', Order.ATOMIC) || '0';
    const b = gen.valueToCode(block, 'B', Order.ATOMIC) || '0';
    const op = block.getFieldValue('OP');

    const opsMap: Record<string, string> = {
      ADD: '+',
      SUBTRACT: '-',
      MULTIPLY: '*',
      DIVIDE: '/',
      POWER: '**',
    };

    const code = `${a} ${opsMap[op]} ${b}`;
    return [code, Order.NONE];
  };

  // gen.forBlock[OPERATOR_KEY.ADD] = (block: Block): [string, number] => {
  //   return [`${value(block, 'A')} + ${value(block, 'B')}`, Order.ADDITION];
  // };

  // gen.forBlock[OPERATOR_KEY.SUBTRACT] = (block: Block): [string, number] => {
  //   return [`${value(block, 'A')} - ${value(block, 'B')}`, Order.SUBTRACTION];
  // };

  // gen.forBlock[OPERATOR_KEY.MULTIPLY] = (block: Block): [string, number] => {
  //   return [`${value(block, 'A')} * ${value(block, 'B')}`, Order.MULTIPLICATION];
  // };

  // gen.forBlock[OPERATOR_KEY.DIVIDE] = (block: Block): [string, number] => {
  //   return [`${value(block, 'A')} / ${value(block, 'B')}`, Order.DIVISION];
  // };

  gen.forBlock[OPERATOR_KEY.MOD] = (block: Block): [string, number] => {
    return [`${value(block, 'A')} % ${value(block, 'B')}`, Order.MODULUS];
  };

  gen.forBlock[OPERATOR_KEY.RANDOM] = (block: Block): [string, number] => {
    const from = value(block, 'FROM');
    const to = value(block, 'TO');
    return [`Math.floor(Math.random() * (${to} - ${from} + 1) + ${from})`, Order.FUNCTION_CALL];
  };

  //   gen.forBlock[OPERATOR_KEY.abs'] = (block: Block): [string, number] => {
  //     return [`Math.abs(${value(block, 'NUM')})`, Order.FUNCTION_CALL];
  //   };

  //   gen.forBlock[OPERATOR_KEY.sqrt'] = (block: Block): [string, number] => {
  //     return [`Math.sqrt(${value(block, 'NUM')})`, Order.FUNCTION_CALL];
  //   };

  //   gen.forBlock[OPERATOR_KEY.floor'] = (block: Block): [string, number] => {
  //     return [`Math.floor(${value(block, 'NUM')})`, Order.FUNCTION_CALL];
  //   };

  //   gen.forBlock[OPERATOR_KEY.ceil'] = (block: Block): [string, number] => {
  //     return [`Math.ceil(${value(block, 'NUM')})`, Order.FUNCTION_CALL];
  //   };

  //   gen.forBlock[OPERATOR_KEY.round'] = (block: Block): [string, number] => {
  //     return [`Math.round(${value(block, 'NUM')})`, Order.FUNCTION_CALL];
  //   };

  // ===== Logic =====

  gen.forBlock[OPERATOR_KEY.AND] = (block: Block): [string, number] => {
    return [`${value(block, 'A', 'false')} && ${value(block, 'B', 'false')}`, Order.LOGICAL_AND];
  };

  gen.forBlock[OPERATOR_KEY.OR] = (block: Block): [string, number] => {
    return [`${value(block, 'A', 'false')} || ${value(block, 'B', 'false')}`, Order.LOGICAL_OR];
  };

  gen.forBlock[OPERATOR_KEY.NOT] = (block: Block): [string, number] => {
    return [`!(${value(block, 'A', 'false')})`, Order.LOGICAL_NOT];
  };

  // ===== So sánh =====

  gen.forBlock[OPERATOR_KEY.EQUALS] = (block: Block): [string, number] => {
    return [`${value(block, 'A')} == ${value(block, 'B')}`, Order.EQUALITY];
  };

  gen.forBlock[OPERATOR_KEY.GT] = (block: Block): [string, number] => {
    return [`${value(block, 'A')} > ${value(block, 'B')}`, Order.RELATIONAL];
  };

  gen.forBlock[OPERATOR_KEY.LT] = (block: Block): [string, number] => {
    return [`${value(block, 'A')} < ${value(block, 'B')}`, Order.RELATIONAL];
  };

  gen.forBlock[OPERATOR_KEY.GTE] = (block: Block): [string, number] => {
    return [`${value(block, 'A')} >= ${value(block, 'B')}`, Order.RELATIONAL];
  };

  gen.forBlock[OPERATOR_KEY.LTE] = (block: Block): [string, number] => {
    return [`${value(block, 'A')} <= ${value(block, 'B')}`, Order.RELATIONAL];
  };

  // ===== Chuỗi =====

  gen.forBlock[OPERATOR_KEY.JOIN] = (block: Block): [string, number] => {
    return [`String(${str(block, 'A')}) + String(${str(block, 'B')})`, Order.ADDITION];
  };

  gen.forBlock[OPERATOR_KEY.LETTER_OF] = (block: Block): [string, number] => {
    return [`(${str(block, 'TEXT')}).charAt((${value(block, 'LETTER')}) - 1)`, Order.FUNCTION_CALL];
  };

  gen.forBlock[OPERATOR_KEY.LENGTH] = (block: Block): [string, number] => {
    return [`(${str(block, 'TEXT')}).length`, Order.MEMBER];
  };

  gen.forBlock[OPERATOR_KEY.CONTAINS] = (block: Block): [string, number] => {
    return [`String(${str(block, 'TEXT')}).includes(String(${str(block, 'SUB')}))`, Order.FUNCTION_CALL];
  };

  // ===== Math unary functions =====
  gen.forBlock[OPERATOR_KEY.ABS] = (block: Block): [string, number] => {
    return [`Math.abs(${value(block, 'NUM')})`, Order.FUNCTION_CALL];
  };

  gen.forBlock[OPERATOR_KEY.SQRT] = (block: Block): [string, number] => {
    return [`Math.sqrt(${value(block, 'NUM')})`, Order.FUNCTION_CALL];
  };

  gen.forBlock[OPERATOR_KEY.FLOOR] = (block: Block): [string, number] => {
    return [`Math.floor(${value(block, 'NUM')})`, Order.FUNCTION_CALL];
  };

  gen.forBlock[OPERATOR_KEY.CEIL] = (block: Block): [string, number] => {
    return [`Math.ceil(${value(block, 'NUM')})`, Order.FUNCTION_CALL];
  };

  gen.forBlock[OPERATOR_KEY.ROUND] = (block: Block): [string, number] => {
    return [`Math.round(${value(block, 'NUM')})`, Order.FUNCTION_CALL];
  };

  // Additional Scratch-style blocks
  gen.forBlock[OPERATOR_KEY.TEXT_INPUT] = (block: Block): [string, number] => {
    const text = block.getFieldValue('TEXT') || '';
    return [`"${text}"`, Order.ATOMIC];
  };

  gen.forBlock[OPERATOR_KEY.TRUE] = (): [string, number] => {
    return ['true', Order.ATOMIC];
  };

  gen.forBlock[OPERATOR_KEY.FALSE] = (): [string, number] => {
    return ['false', Order.ATOMIC];
  };
};
