import { BLOCK_COLORS, SENSING_KEY } from '../constants';
import type { Translations } from '@/contexts/i18nContext';

export const createSensingToolBox = (t: Translations) => {
  return {
    kind: 'category',
    name: t.blockly.categories.sensing,
    colour: BLOCK_COLORS.SENSING,
    contents: [
      { kind: 'block', type: SENSING_KEY.TOUCH_OBJECT },
      { kind: 'block', type: SENSING_KEY.KEY_PRESS },
      { kind: 'block', type: SENSING_KEY.MOUSE_DOWN },
      { kind: 'block', type: SENSING_KEY.MOUSE_X },
      { kind: 'block', type: SENSING_KEY.MOUSE_Y },
      {
        kind: 'block',
        type: SENSING_KEY.ASK_AND_WAIT,
        inputs: {
          QUESTION: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultAskQuestion }
            }
          }
        }
      },
      { kind: 'block', type: SENSING_KEY.ANSWER },
      { kind: 'block', type: SENSING_KEY.LOUDNESS },
      { kind: 'block', type: SENSING_KEY.TIMER },
      { kind: 'block', type: SENSING_KEY.RESET_TIMER },
      { kind: 'block', type: SENSING_KEY.CURRENT },
    ],
  };
};
