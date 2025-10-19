import { BLOCK_COLORS, LOOKS_KEY } from '../constants';
import type { Translations } from '@/contexts/i18nContext';

export const createLooksToolbox = (t: Translations) => {
  return {
    kind: 'category',
    name: t.blockly.categories.looks,
    colour: BLOCK_COLORS.LOOKS,
    contents: [
      {
        kind: 'block',
        type: LOOKS_KEY.SAY_FOR_SECONDS,
        inputs: {
          TEXT: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultHelloValue }
            }
          },
          SECS: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 2 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: LOOKS_KEY.SAY,
        inputs: {
          TEXT: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultHelloValue }
            }
          }
        }
      },
      {
        kind: 'block',
        type: LOOKS_KEY.THINK_FOR_SECONDS,
        inputs: {
          TEXT: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultHmmValue }
            }
          },
          SECS: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 2 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: LOOKS_KEY.THINK,
        inputs: {
          TEXT: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultHmmValue }
            }
          }
        }
      },
      { kind: 'block', type: LOOKS_KEY.SWITCH_COSTUME_TO },
      { kind: 'block', type: LOOKS_KEY.NEXT_COSTUME },
      { kind: 'block', type: LOOKS_KEY.SWITCH_BACK_DROP_TO },
      { kind: 'block', type: LOOKS_KEY.NEXT_BACKDROP },
      {
        kind: 'block',
        type: LOOKS_KEY.CHANGE_SIZE_BY,
        inputs: {
          SIZE: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 10 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: LOOKS_KEY.SET_SIZE_TO,
        inputs: {
          SIZE: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 100 }
            }
          }
        }
      },
      { kind: 'block', type: LOOKS_KEY.SHOW },
      { kind: 'block', type: LOOKS_KEY.HIDE },
      { kind: 'block', type: 'looks_size' },
    ],
  };
};
