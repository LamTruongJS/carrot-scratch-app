import { BLOCK_COLORS } from '../constants';
import { CONTROL_KEY } from './../constants';
import type { Translations } from '@/contexts/i18nContext';

export const createControlToolbox = (t: Translations) => {
  return {
    kind: 'category',
    name: t.blockly.categories.control,
    colour: BLOCK_COLORS.CONTROL,
    contents: [
      {
        kind: 'block',
        type: CONTROL_KEY.WAIT,
        inputs: {
          SECS: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 1 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: CONTROL_KEY.REPEAT,
        inputs: {
          TIMES: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 10 }
            }
          }
        }
      },
      { kind: 'block', type: CONTROL_KEY.FOREVER },
      { kind: 'block', type: CONTROL_KEY.IF },
      { kind: 'block', type: CONTROL_KEY.IF_ELSE },
      { kind: 'block', type: CONTROL_KEY.WAIT_UNTIL },
      { kind: 'block', type: CONTROL_KEY.REPEAT_UNTIL },
      { kind: 'block', type: CONTROL_KEY.STOP },
    ],
  };
};
