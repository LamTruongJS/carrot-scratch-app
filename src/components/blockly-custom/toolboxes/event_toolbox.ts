import { BLOCK_COLORS } from '../constants';
import { EVENT_KEY } from './../constants';
import type { Translations } from '@/contexts/i18nContext';

export const createEventToolbox = (t: Translations) => {
  return {
    kind: 'category',
    name: t.blockly.categories.events,
    colour: BLOCK_COLORS.EVENTS,
    contents: [
      { kind: 'block', type: EVENT_KEY.WHEN_FLAG_CLICKED },
      { kind: 'block', type: EVENT_KEY.WHEN_KEY_PRESSED },
      { kind: 'block', type: EVENT_KEY.WHEN_THIS_SPRITE_CLICKED },
      { kind: 'block', type: EVENT_KEY.WHEN_BACKDROP_SWITCHES_TO },
      {
        kind: 'block',
        type: EVENT_KEY.WHEN_LOUDNESS_GREATER,
        inputs: {
          LOUDNESS: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 10 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: EVENT_KEY.WHEN_RECEIVE,
        inputs: {
          MESSAGE: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultMessageValue }
            }
          }
        }
      },
      {
        kind: 'block',
        type: EVENT_KEY.WHEN_BROADCAST,
        inputs: {
          MESSAGE: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultMessageValue }
            }
          }
        }
      },
      {
        kind: 'block',
        type: EVENT_KEY.WHEN_BROADCAST_AND_WAIT,
        inputs: {
          MESSAGE: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultMessageValue }
            }
          }
        }
      },
    ],
  };
};
