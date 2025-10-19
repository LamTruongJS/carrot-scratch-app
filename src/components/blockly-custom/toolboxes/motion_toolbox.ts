import { BLOCK_COLORS, MOTION_KEY } from '../constants';
import type { Translations } from '@/contexts/i18nContext';

export const createMotionToolbox = (t: Translations) => {
  return {
    kind: 'category',
    name: t.blockly.categories.motion,
    colour: BLOCK_COLORS.MOTION,
    contents: [
      {
        kind: 'block',
        type: MOTION_KEY.MOVE_STEP,
        inputs: {
          STEPS: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 10 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: MOTION_KEY.TURN_RIGHT,
        inputs: {
          DEGREES: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 15 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: MOTION_KEY.TURN_LEFT,
        inputs: {
          DEGREES: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 15 }
            }
          }
        }
      },
      { kind: 'block', type: MOTION_KEY.GOTO_DROPDOWN },
      {
        kind: 'block',
        type: MOTION_KEY.GOTO_XY,
        inputs: {
          X: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          },
          Y: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: MOTION_KEY.GLIDE_TO_DROPDOWN,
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
        type: MOTION_KEY.GLIDE_TO_XY,
        inputs: {
          SECS: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 1 }
            }
          },
          X: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          },
          Y: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: MOTION_KEY.POINT_IN_DIRECTION,
        inputs: {
          DIRECTION: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 90 }
            }
          }
        }
      },
      { kind: 'block', type: MOTION_KEY.POINT_TO_WARDS },
      {
        kind: 'block',
        type: MOTION_KEY.CHANGE_X_BY,
        inputs: {
          DX: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 10 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: MOTION_KEY.SET_X,
        inputs: {
          X: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: MOTION_KEY.CHANGE_Y_BY,
        inputs: {
          DY: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 10 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: MOTION_KEY.SET_Y,
        inputs: {
          Y: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          }
        }
      },
      { kind: 'block', type: MOTION_KEY.SET_ROTATION_STYLE },
      { kind: 'block', type: MOTION_KEY.IF_ON_EDGE_BOUNCE },
      { kind: 'block', type: MOTION_KEY.X_POSITION },
      { kind: 'block', type: MOTION_KEY.Y_POSITION },
      { kind: 'block', type: MOTION_KEY.DIRECTION },
    ],
  };
};
