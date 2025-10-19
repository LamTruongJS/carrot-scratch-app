import * as Blockly from 'blockly';
import {
  CUSTOM_STYLES,
  EVENT_KEY,
  LOOKS_KEY,
  MOTION_KEY,
  CONTROL_KEY,
  SOUND_KEY,
  OPERATOR_KEY,
  SENSING_KEY,
  VARIABLES_KEY,
  DRAG_CONFIG,
} from './constants';
// import { getVolume } from './audioManager';
import { getLoudness } from '../../utils/audioManager';
import { dragStateManager } from '../../utils/DragStateManager';

// Block to command converter utility
export const blockToCommand = (block: any): any => {
  if (!block) return null;

  const type = block.type;

  const parseCommandChain = (block: any): any[] => {
    const commands = [];
    let current = block;
    while (current) {
      const parsed = blockToCommand(current);
      if (parsed) commands.push(parsed);
      current = current.getNextBlock();
    }
    return commands;
  };

  // Helper function to safely get field values
  const getFieldValue = (fieldName: string, defaultValue: string = '') => {
    try {
      return block.getFieldValue(fieldName) || defaultValue;
    } catch {
      return defaultValue;
    }
  };

  // Helper function to safely get input values
  const getInputValue = (inputName: string) => {
    try {
      const inputBlock = block.getInputTargetBlock(inputName);
      return inputBlock ? blockToCommand(inputBlock) : null;
    } catch {
      return null;
    }
  };

  switch (type) {
    // Event blocks
    case EVENT_KEY.WHEN_FLAG_CLICKED:
      return {
        type: EVENT_KEY.WHEN_FLAG_CLICKED,
        subcommands: getInputValue('BODY')
          ? parseCommandChain(block.getInputTargetBlock('BODY'))
          : [],
      };

    case EVENT_KEY.WHEN_KEY_PRESSED:
      return {
        type: EVENT_KEY.WHEN_KEY_PRESSED,
        key: getFieldValue('KEY', 'space'),
        subcommands: getInputValue('BODY')
          ? parseCommandChain(block.getInputTargetBlock('BODY'))
          : [],
      };

    case EVENT_KEY.WHEN_THIS_SPRITE_CLICKED:
      return {
        type: EVENT_KEY.WHEN_THIS_SPRITE_CLICKED,
        subcommands: getInputValue('BODY')
          ? parseCommandChain(block.getInputTargetBlock('BODY'))
          : [],
      };

    case EVENT_KEY.WHEN_BACKDROP_SWITCHES_TO:
      return {
        type: EVENT_KEY.WHEN_BACKDROP_SWITCHES_TO,
        backdrop: getFieldValue('BACKDROP'),
        subcommands: getInputValue('BODY')
          ? parseCommandChain(block.getInputTargetBlock('BODY'))
          : [],
      };

    // ===== UPDATED: Event blocks with proper logic =====
    case EVENT_KEY.WHEN_LOUDNESS_GREATER:
      return {
        type: EVENT_KEY.WHEN_LOUDNESS_GREATER,
        threshold: getInputValue('LOUDNESS') || { type: 'operator_number_input', value: 0 },
        subcommands: getInputValue('BODY')
          ? parseCommandChain(block.getInputTargetBlock('BODY'))
          : [],
      };

    case EVENT_KEY.WHEN_RECEIVE:
      return {
        type: EVENT_KEY.WHEN_RECEIVE,
        message: getInputValue('MESSAGE') || { type: 'operator_text_input', value: 'message1' },
        subcommands: getInputValue('BODY')
          ? parseCommandChain(block.getInputTargetBlock('BODY'))
          : [],
      };

    case EVENT_KEY.WHEN_BROADCAST:
      return {
        type: EVENT_KEY.WHEN_BROADCAST,
        message: getInputValue('MESSAGE') || { type: 'operator_text_input', value: 'message1' },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case EVENT_KEY.WHEN_BROADCAST_AND_WAIT:
      return {
        type: EVENT_KEY.WHEN_BROADCAST_AND_WAIT,
        message: getInputValue('MESSAGE') || { type: 'operator_text_input', value: 'message1' },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    // Motion blocks
    case MOTION_KEY.MOVE_STEP:
      return {
        type: MOTION_KEY.MOVE_STEP,
        steps: getInputValue('STEPS') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.TURN_RIGHT:
      return {
        type: MOTION_KEY.TURN_RIGHT,
        angle: getInputValue('DEGREES') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.TURN_LEFT:
      return {
        type: MOTION_KEY.TURN_LEFT,
        angle: getInputValue('DEGREES') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.GOTO_XY:
      return {
        type: MOTION_KEY.GOTO_XY,
        x: getInputValue('X') || { type: 'operator_number_input', value: 0 },
        y: getInputValue('Y') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.GOTO_DROPDOWN:
      return {
        type: MOTION_KEY.GOTO_DROPDOWN,
        target: getFieldValue('TARGET'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.GLIDE_TO_XY:
      return {
        type: MOTION_KEY.GLIDE_TO_XY,
        x: getInputValue('X') || { type: 'operator_number_input', value: 0 },
        y: getInputValue('Y') || { type: 'operator_number_input', value: 0 },
        duration: getInputValue('SECS') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.GLIDE_TO_DROPDOWN:
      return {
        type: MOTION_KEY.GLIDE_TO_DROPDOWN,
        target: getFieldValue('TARGET'),
        duration: getInputValue('SECS') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.POINT_IN_DIRECTION:
      return {
        type: MOTION_KEY.POINT_IN_DIRECTION,
        direction: getInputValue('DIRECTION') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.POINT_TO_WARDS:
      return {
        type: MOTION_KEY.POINT_TO_WARDS,
        target: getFieldValue('TARGET'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.CHANGE_X_BY:
      return {
        type: MOTION_KEY.CHANGE_X_BY,
        value: getInputValue('DX') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.SET_X:
      return {
        type: MOTION_KEY.SET_X,
        value: getInputValue('X') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.CHANGE_Y_BY:
      return {
        type: MOTION_KEY.CHANGE_Y_BY,
        value: getInputValue('DY') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.SET_Y:
      return {
        type: MOTION_KEY.SET_Y,
        value: getInputValue('Y') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.SET_ROTATION_STYLE:
      return {
        type: MOTION_KEY.SET_ROTATION_STYLE,
        style: getFieldValue('STYLE', 'all around'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.IF_ON_EDGE_BOUNCE:
      return {
        type: MOTION_KEY.IF_ON_EDGE_BOUNCE,
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case MOTION_KEY.X_POSITION:
      return { type: MOTION_KEY.X_POSITION };

    case MOTION_KEY.Y_POSITION:
      return { type: MOTION_KEY.Y_POSITION };

    case MOTION_KEY.DIRECTION:
      return { type: MOTION_KEY.DIRECTION };


    // Looks blocks
    case LOOKS_KEY.SIZE:
      return { type: LOOKS_KEY.SIZE };

    case LOOKS_KEY.SAY:
      return {
        type: LOOKS_KEY.SAY,
        message: getInputValue('TEXT') || { type: 'operator_text_input', value: 'Hello!' },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case LOOKS_KEY.SAY_FOR_SECONDS:
      return {
        type: LOOKS_KEY.SAY_FOR_SECONDS,
        message: getInputValue('TEXT') || { type: 'operator_text_input', value: 'Hello!' },
        duration: getInputValue('SECS') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case LOOKS_KEY.THINK:
      return {
        type: LOOKS_KEY.THINK,
        message: getInputValue('TEXT') || { type: 'operator_text_input', value: 'Hmm...' },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case LOOKS_KEY.THINK_FOR_SECONDS:
      return {
        type: LOOKS_KEY.THINK_FOR_SECONDS,
        message: getInputValue('TEXT') || { type: 'operator_text_input', value: 'Hmm...' },
        duration: getInputValue('SECS') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case LOOKS_KEY.SWITCH_COSTUME_TO:
      return {
        type: LOOKS_KEY.SWITCH_COSTUME_TO,
        costume: getFieldValue('COSTUME'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case LOOKS_KEY.NEXT_COSTUME:
      return {
        type: LOOKS_KEY.NEXT_COSTUME,
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case LOOKS_KEY.SWITCH_BACK_DROP_TO:
      return {
        type: LOOKS_KEY.SWITCH_BACK_DROP_TO,
        backdrop: getFieldValue('BACKDROP'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case LOOKS_KEY.NEXT_BACKDROP:
      return {
        type: LOOKS_KEY.NEXT_BACKDROP,
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case LOOKS_KEY.CHANGE_SIZE_BY:
      return {
        type: LOOKS_KEY.CHANGE_SIZE_BY,
        value: getInputValue('SIZE') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case LOOKS_KEY.SET_SIZE_TO:
      return {
        type: LOOKS_KEY.SET_SIZE_TO,
        value: getInputValue('SIZE') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case LOOKS_KEY.SHOW:
      return {
        type: LOOKS_KEY.SHOW,
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case LOOKS_KEY.HIDE:
      return {
        type: LOOKS_KEY.HIDE,
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    // Sound blocks - Basic playback
    case SOUND_KEY.PLAY:
      return {
        type: SOUND_KEY.PLAY,
        soundId: getFieldValue('SOUND'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case SOUND_KEY.PLAY_UNTIL_DONE:
      return {
        type: SOUND_KEY.PLAY_UNTIL_DONE,
        soundId: getFieldValue('SOUND'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case SOUND_KEY.STOP_ALL_SOUNDS:
      return {
        type: SOUND_KEY.STOP_ALL_SOUNDS,
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    // Sound blocks - Volume controls
    case SOUND_KEY.CHANGE_VOLUME_BY: {
      const valueInput = getInputValue('VALUE');
      // If valueInput is a math_number block, get its value, otherwise use default
      const value = valueInput && valueInput.type === 'math_number' ? valueInput.value : 0;
      return {
        type: SOUND_KEY.CHANGE_VOLUME_BY,
        value: parseFloat(value.toString()),
        valueInput: valueInput, // Keep the original input for complex expressions
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };
    }

    case SOUND_KEY.SET_VOLUME_TO: {
      const valueInput = getInputValue('VALUE');
      // If valueInput is a math_number block, get its value, otherwise use default
      const value = valueInput && valueInput.type === 'math_number' ? valueInput.value : 0;
      return {
        type: SOUND_KEY.SET_VOLUME_TO,
        value: parseFloat(value.toString()),
        valueInput: valueInput, // Keep the original input for complex expressions
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };
    }

    case SOUND_KEY.GET_VOLUME:
      return {
        type: SOUND_KEY.GET_VOLUME,
      };

    // Sound blocks - Pitch controls
    case SOUND_KEY.CHANGE_PITCH_BY: {
      const valueInput = getInputValue('VALUE');
      const value = valueInput && valueInput.type === 'math_number' ? valueInput.value : 0;
      return {
        type: SOUND_KEY.CHANGE_PITCH_BY,
        value: parseFloat(value.toString()),
        valueInput: valueInput,
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };
    }

    case SOUND_KEY.SET_PITCH_TO: {
      const valueInput = getInputValue('VALUE');
      const value = valueInput && valueInput.type === 'math_number' ? valueInput.value : 0;
      return {
        type: SOUND_KEY.SET_PITCH_TO,
        value: parseFloat(value.toString()),
        valueInput: valueInput,
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };
    }

    // Sound blocks - Pan controls
    case SOUND_KEY.CHANGE_PAN_BY: {
      const valueInput = getInputValue('VALUE');
      const value = valueInput && valueInput.type === 'math_number' ? valueInput.value : 0;
      return {
        type: SOUND_KEY.CHANGE_PAN_BY,
        value: parseFloat(value.toString()),
        valueInput: valueInput,
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };
    }

    case SOUND_KEY.SET_PAN_TO: {
      const valueInput = getInputValue('VALUE');
      const value = valueInput && valueInput.type === 'math_number' ? valueInput.value : 0;
      return {
        type: SOUND_KEY.SET_PAN_TO,
        value: parseFloat(value.toString()),
        valueInput: valueInput,
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };
    }

    // Control blocks
    case CONTROL_KEY.WAIT:
      return {
        type: CONTROL_KEY.WAIT,
        duration: getInputValue('SECS') || { type: 'operator_number_input', value: 0 },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case CONTROL_KEY.REPEAT: {
      const timesInput = getInputValue('TIMES');
      return {
        type: CONTROL_KEY.REPEAT,
        count: timesInput || { type: 'operator_number_input', value: 0 }, // Store the input block for evaluation or default
        subcommands: getInputValue('BODY')
          ? parseCommandChain(block.getInputTargetBlock('BODY'))
          : [],
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };
    }

    case CONTROL_KEY.FOREVER:
      return {
        type: CONTROL_KEY.FOREVER,
        subcommands: getInputValue('BODY')
          ? parseCommandChain(block.getInputTargetBlock('BODY'))
          : [],
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case CONTROL_KEY.IF:
      return {
        type: CONTROL_KEY.IF,
        condition: getInputValue('CONDITION'),
        subcommands: getInputValue('BODY')
          ? parseCommandChain(block.getInputTargetBlock('BODY'))
          : [],
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case CONTROL_KEY.IF_ELSE:
      return {
        type: CONTROL_KEY.IF_ELSE,
        condition: getInputValue('CONDITION'),
        subcommands: getInputValue('BODY')
          ? parseCommandChain(block.getInputTargetBlock('BODY'))
          : [],
        elseSubcommands: getInputValue('ELSE_BODY')
          ? parseCommandChain(block.getInputTargetBlock('ELSE_BODY'))
          : [],
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case CONTROL_KEY.REPEAT_UNTIL:
      return {
        type: CONTROL_KEY.REPEAT_UNTIL,
        condition: getInputValue('CONDITION'),
        subcommands: getInputValue('BODY')
          ? parseCommandChain(block.getInputTargetBlock('BODY'))
          : [],
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case CONTROL_KEY.WAIT_UNTIL:
      return {
        type: CONTROL_KEY.WAIT_UNTIL,
        condition: getInputValue('CONDITION'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case CONTROL_KEY.STOP:
      return {
        type: CONTROL_KEY.STOP,
        stopOption: getFieldValue('STOP_OPTION', 'ALL'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    // Operator blocks
    case OPERATOR_KEY.NUMBER_INPUT:
      return {
        type: OPERATOR_KEY.NUMBER_INPUT,
        value: parseFloat(getFieldValue('NUM', '0')),
      };

    case OPERATOR_KEY.TEXT_INPUT:
      return {
        type: OPERATOR_KEY.TEXT_INPUT,
        value: getFieldValue('TEXT', ''),
      };

    case OPERATOR_KEY.TRUE:
      return {
        type: OPERATOR_KEY.TRUE,
        value: true,
      };

    case OPERATOR_KEY.FALSE:
      return {
        type: OPERATOR_KEY.FALSE,
        value: false,
      };

    case OPERATOR_KEY.MATH_OPERATOR:
      return {
        type: OPERATOR_KEY.MATH_OPERATOR,
        operator: getFieldValue('OP'),
        left: getInputValue('A'),
        right: getInputValue('B'),
      };

    // Logic blocks

    // Comparison blocks
    case OPERATOR_KEY.EQUALS:
      return {
        type: OPERATOR_KEY.EQUALS,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.GT:
      return {
        type: OPERATOR_KEY.GT,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.LT:
      return {
        type: OPERATOR_KEY.LT,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.GTE:
      return {
        type: OPERATOR_KEY.GTE,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.LTE:
      return {
        type: OPERATOR_KEY.LTE,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    // String blocks

    // Math function blocks

    case OPERATOR_KEY.ADD:
      return {
        type: OPERATOR_KEY.ADD,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.SUBTRACT:
      return {
        type: OPERATOR_KEY.SUBTRACT,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.MULTIPLY:
      return {
        type: OPERATOR_KEY.MULTIPLY,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.DIVIDE:
      return {
        type: OPERATOR_KEY.DIVIDE,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.MOD:
      return {
        type: OPERATOR_KEY.MOD,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.RANDOM:
      return {
        type: OPERATOR_KEY.RANDOM,
        from: getInputValue('FROM'),
        to: getInputValue('TO'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    // case OPERATOR_KEY.EQUALS:
    // case OPERATOR_KEY.LT:
    // case OPERATOR_KEY.GT:
    //   return {
    //     type,
    //     a: getInputValue('A'),
    //     b: getInputValue('B'),
    //     next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
    //   };

    case OPERATOR_KEY.AND:
    case OPERATOR_KEY.OR:
      return {
        type,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.NOT:
      return {
        type: OPERATOR_KEY.NOT,
        a: getInputValue('A'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.JOIN:
      return {
        type: OPERATOR_KEY.JOIN,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.LETTER_OF:
      return {
        type: OPERATOR_KEY.LETTER_OF,
        letter: getInputValue('LETTER'),
        text: getInputValue('TEXT'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.LENGTH:
      return {
        type: OPERATOR_KEY.LENGTH,
        text: getInputValue('TEXT'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.GTE:
      return {
        type: OPERATOR_KEY.GTE,
        a: getInputValue('A'),
        b: getInputValue('B'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    // case OPERATOR_KEY.LTE:
    //   return {
    //     type: OPERATOR_KEY.LTE,
    //     left: getInputValue('A'),
    //     right: getInputValue('B'),
    //     next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
    //   };

    case OPERATOR_KEY.CONTAINS:
      return {
        type: OPERATOR_KEY.CONTAINS,
        text: getInputValue('TEXT'),
        sub: getInputValue('SUB'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case OPERATOR_KEY.ABS:
    case OPERATOR_KEY.SQRT:
    case OPERATOR_KEY.FLOOR:
    case OPERATOR_KEY.CEIL:
    case OPERATOR_KEY.ROUND:
      return {
        type,
        num: getInputValue('NUM'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    // ===== SENSING BLOCKS =====
    case SENSING_KEY.KEY_PRESS:
      return {
        type: SENSING_KEY.KEY_PRESS,
        key: getFieldValue('KEY', 'space'),
      };

    case SENSING_KEY.MOUSE_DOWN:
      return {
        type: SENSING_KEY.MOUSE_DOWN,
      };

    case SENSING_KEY.MOUSE_X:
      return {
        type: SENSING_KEY.MOUSE_X,
      };

    case SENSING_KEY.MOUSE_Y:
      return {
        type: SENSING_KEY.MOUSE_Y,
      };

    case SENSING_KEY.ASK_AND_WAIT:
      return {
        type: SENSING_KEY.ASK_AND_WAIT,
        question: getInputValue('QUESTION'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case SENSING_KEY.ANSWER:
      return {
        type: SENSING_KEY.ANSWER,
      };

    // Timer
    case SENSING_KEY.TIMER:
      return {
        type: SENSING_KEY.TIMER,
      };

    // Reset Timer
    case SENSING_KEY.RESET_TIMER:
      return {
        type: SENSING_KEY.RESET_TIMER,
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    // Current date/time parts
    case SENSING_KEY.CURRENT:
      return {
        type: SENSING_KEY.CURRENT,
        unit: getFieldValue('UNIT', 'second'),
      };


    // Touching detection
    case SENSING_KEY.TOUCH_OBJECT:
      return {
        type: SENSING_KEY.TOUCH_OBJECT,
        target: getFieldValue('TARGET', 'mouse-pointer'),
      };

    // Distance sensing
    case 'sensing_distance_to':
      return {
        type: 'sensing_distance_to',
        target: getFieldValue('TARGET', 'mouse pointer'),
      };

    // Loudness sensing - NOW WORKING!
    case SENSING_KEY.LOUDNESS:
      return {
        type: SENSING_KEY.LOUDNESS,
        value: getLoudness(), // Get actual current loudness
      };


    // Basic Blockly blocks
    case 'math_number':
      return {
        type: 'math_number',
        value: parseFloat(getFieldValue('NUM', '0')),
      };

    case 'text':
      return {
        type: 'text',
        value: getFieldValue('TEXT', ''),
      };

    case 'logic_boolean':
      return {
        type: 'logic_boolean',
        value: getFieldValue('BOOL', 'TRUE') === 'TRUE',
      };

    // Variable blocks
    case VARIABLES_KEY.SET_VARIABLE:
      return {
        type: VARIABLES_KEY.SET_VARIABLE,
        VAR: getFieldValue('VAR', 'my variable'),
        VALUE: getInputValue('VALUE') || { type: 'operator_text_input', value: '' },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case VARIABLES_KEY.CHANGE_VARIABLE:
      return {
        type: VARIABLES_KEY.CHANGE_VARIABLE,
        VAR: getFieldValue('VAR', 'my variable'),
        VALUE: getInputValue('VALUE') || { type: 'operator_text_input', value: 'world' },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case VARIABLES_KEY.SHOW_VARIABLE:
      return {
        type: VARIABLES_KEY.SHOW_VARIABLE,
        VAR: getFieldValue('VAR', 'my variable'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case VARIABLES_KEY.HIDE_VARIABLE:
      return {
        type: VARIABLES_KEY.HIDE_VARIABLE,
        VAR: getFieldValue('VAR', 'my variable'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case VARIABLES_KEY.VARIABLE_VALUE:
      return {
        type: VARIABLES_KEY.VARIABLE_VALUE,
        VAR: getFieldValue('VAR', 'my variable'),
      };

    // List blocks
    case VARIABLES_KEY.LIST_ADD:
      return {
        type: VARIABLES_KEY.LIST_ADD,
        LIST: getFieldValue('LIST', 'my list'),
        ITEM: getInputValue('ITEM') || { type: 'operator_text_input', value: 'thing' },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case VARIABLES_KEY.LIST_DELETE:
      return {
        type: VARIABLES_KEY.LIST_DELETE,
        LIST: getFieldValue('LIST', 'my list'),
        INDEX: getFieldValue('INDEX', 'first'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case VARIABLES_KEY.LIST_INSERT:
      return {
        type: VARIABLES_KEY.LIST_INSERT,
        LIST: getFieldValue('LIST', 'my list'),
        INDEX: getInputValue('INDEX') || { type: 'operator_number_input', value: 0 },
        ITEM: getInputValue('ITEM') || { type: 'operator_text_input', value: 'thing' },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case VARIABLES_KEY.LIST_REPLACE:
      return {
        type: VARIABLES_KEY.LIST_REPLACE,
        LIST: getFieldValue('LIST', 'my list'),
        INDEX: getFieldValue('INDEX', 'first'),
        ITEM: getInputValue('ITEM') || { type: 'operator_text_input', value: 'thing' },
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case VARIABLES_KEY.LIST_ITEM:
      return {
        type: VARIABLES_KEY.LIST_ITEM,
        LIST: getFieldValue('LIST', 'my list'),
        INDEX: getFieldValue('INDEX', 'first'),
      };

    case VARIABLES_KEY.LIST_LENGTH:
      return {
        type: VARIABLES_KEY.LIST_LENGTH,
        LIST: getFieldValue('LIST', 'my list'),
      };

    case VARIABLES_KEY.LIST_CONTAINS:
      return {
        type: VARIABLES_KEY.LIST_CONTAINS,
        LIST: getFieldValue('LIST', 'my list'),
        ITEM: getInputValue('ITEM') || { type: 'operator_text_input', value: 'thing' },
      };

    case VARIABLES_KEY.SHOW_LIST:
      return {
        type: VARIABLES_KEY.SHOW_LIST,
        LIST: getFieldValue('LIST', 'my list'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    case VARIABLES_KEY.HIDE_LIST:
      return {
        type: VARIABLES_KEY.HIDE_LIST,
        LIST: getFieldValue('LIST', 'my list'),
        next: block.getNextBlock() ? blockToCommand(block.getNextBlock()) : null,
      };

    default:
      console.warn(`Unknown block type: ${type}`);
      return null;
  }
};

// Get blocks from workspace utility
export const getBlocksFromWorkspace = (workspace: Blockly.WorkspaceSvg | null): any[] => {
  if (!workspace) return [];

  try {
    const blocks = workspace.getTopBlocks(true);
    const commands: any[] = [];

    blocks.forEach((block) => {
      try {
        const command = blockToCommand(block);
        if (command) {
          commands.push(command);
        }
      } catch (error) {
        console.error('Error processing block:', block, error);
      }
    });

    return commands;
  } catch (error) {
    console.error('Error getting blocks from workspace:', error);
    return [];
  }
};

// Create and apply custom styles
export const applyCustomStyles = (element: HTMLDivElement): HTMLStyleElement => {
  const existingStyle = (element as any).customStyle;
  if (existingStyle && document.head.contains(existingStyle)) {
    return existingStyle;
  }

  const style = document.createElement('style');
  style.textContent = CUSTOM_STYLES;
  document.head.appendChild(style);
  (element as any).customStyle = style;
  return style;
};

// Cleanup utilities
export const cleanupCustomStyles = (element: HTMLDivElement): void => {
  if (element && (element as any).customStyle) {
    const style = (element as any).customStyle;
    if (document.head.contains(style)) {
      document.head.removeChild(style);
    }
    delete (element as any).customStyle;
  }
};

// Prevent wheel zoom utility
export const createWheelZoomPreventer = () => {
  return (e: WheelEvent) => {
    const target = e.target as HTMLElement;

    // Allow scrolling on toolbox and flyout areas
    if (
      target.closest('.blocklyToolboxDiv') ||
      target.closest('.blocklyFlyout') ||
      target.closest('.blocklyScrollbarHorizontal') ||
      target.closest('.blocklyScrollbarVertical')
    ) {
      return; // Allow normal scroll behavior
    }

    // Only prevent zoom when not holding Ctrl/Cmd key and on workspace area
    if (!e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
};

export class WorkspaceOperationsManager {
  private workspace: Blockly.WorkspaceSvg | null = null;
  private pendingOperations: Array<() => void> = [];
  private operationTimer: NodeJS.Timeout | null = null;

  constructor(workspace: Blockly.WorkspaceSvg) {
    this.workspace = workspace;
    this.setupDragStateIntegration();
  }

  private setupDragStateIntegration() {
    dragStateManager.setCallbacks({
      onDragEnd: () => {
        // Execute pending operations after drag ends
        this.executePendingOperations();
      }
    });
  }

  // Queue operation to run when drag is complete
  queueOperation(operation: () => void, immediate: boolean = false) {
    if (!dragStateManager.isDragging() || immediate) {
      operation();
    } else {
      this.pendingOperations.push(operation);
      console.log('Queued operation for after drag completion');
    }
  }

  // Execute all pending operations
  private executePendingOperations() {
    if (this.operationTimer) {
      clearTimeout(this.operationTimer);
    }

    this.operationTimer = setTimeout(() => {
      const operations = [...this.pendingOperations];
      this.pendingOperations = [];

      console.log(`Executing ${operations.length} pending operations`);
      operations.forEach(op => {
        try {
          op();
        } catch (error) {
          console.error('Error executing pending operation:', error);
        }
      });
    }, DRAG_CONFIG.DRAG_END_DELAY_MS);
  }

  // Smart resize that respects drag operations
  smartResize() {
    this.queueOperation(() => {
      if (this.workspace) {
        this.workspace.resize();
      }
    });
  }

  // Smart block loading
  smartLoadBlocks(serializedData: any) {
    this.queueOperation(() => {
      if (this.workspace) {
        try {
          this.workspace.clear();
          Blockly.serialization.workspaces.load(serializedData, this.workspace);
        } catch (error) {
          console.error('Error in smart block loading:', error);
        }
      }
    });
  }

  // Smart save blocks
  smartSaveBlocks(): any {
    if (dragStateManager.isDragging()) {
      console.log('Deferring save due to active drag operation');
      return null;
    }

    if (this.workspace) {
      return Blockly.serialization.workspaces.save(this.workspace);
    }
    return null;
  }

  cleanup() {
    if (this.operationTimer) {
      clearTimeout(this.operationTimer);
    }
    this.pendingOperations = [];
    this.workspace = null;
  }
}

// Enhanced debounce utility for drag-sensitive operations
export const createDragAwareDebounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number = DRAG_CONFIG.SAVE_DEBOUNCE_MS
) => {
  let timeoutId: NodeJS.Timeout | null = null;
  let lastArgs: Parameters<T> | null = null;

  const debouncedFunction = (...args: Parameters<T>) => {
    lastArgs = args;

    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    const executeFunction = () => {
      if (!dragStateManager.isDragging() && lastArgs) {
        func(...lastArgs);
        lastArgs = null;
      } else {
        // Re-schedule if still dragging
        timeoutId = setTimeout(executeFunction, delay);
      }
    };

    timeoutId = setTimeout(executeFunction, delay);
  };

  debouncedFunction.cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    lastArgs = null;
  };

  debouncedFunction.flush = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    if (lastArgs && !dragStateManager.isDragging()) {
      func(...lastArgs);
      lastArgs = null;
    }
  };

  return debouncedFunction;
};

// Performance monitoring utilities
export const PerformanceMonitor = {
  dragStartTime: 0,
  dragEvents: 0,

  startMonitoring() {
    this.dragStartTime = performance.now();
    this.dragEvents = 0;
  },

  recordEvent() {
    this.dragEvents++;
  },

  getStats() {
    const duration = performance.now() - this.dragStartTime;
    const eventsPerSecond = this.dragEvents / (duration / 1000);

    return {
      duration: Math.round(duration),
      eventCount: this.dragEvents,
      eventsPerSecond: Math.round(eventsPerSecond * 100) / 100,
      performance: eventsPerSecond > 30 ? 'good' : eventsPerSecond > 15 ? 'fair' : 'poor'
    };
  }
};

// Export utility functions for workspace management
export const workspaceUtils = {
  createOperationsManager: (workspace: Blockly.WorkspaceSvg) =>
    new WorkspaceOperationsManager(workspace),

  createDragAwareDebounce,

  isWorkspaceStable: () => !dragStateManager.isDragging(),

  safeSave: (workspace: Blockly.WorkspaceSvg | null) => {
    if (!workspace || dragStateManager.isDragging()) {
      return null;
    }
    return Blockly.serialization.workspaces.save(workspace);
  },

  safeLoad: (workspace: Blockly.WorkspaceSvg | null, data: any) => {
    if (!workspace || !data || dragStateManager.isDragging()) {
      return false;
    }
    try {
      workspace.clear();
      Blockly.serialization.workspaces.load(data, workspace);
      return true;
    } catch (error) {
      console.error('Safe load failed:', error);
      return false;
    }
  }
};