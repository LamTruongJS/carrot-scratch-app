import { BLOCK_COLORS } from '../constants';
import { OPERATOR_KEY } from '../constants';
import type { Translations } from '@/contexts/i18nContext';

export const createOperatorToolBox = (t: Translations) => {
  return {
    kind: 'category',
    name: t.blockly.categories.operators,
    colour: BLOCK_COLORS.OPERATOR,
    contents: [
      // Input blocks
      { kind: 'block', type: OPERATOR_KEY.NUMBER_INPUT },
      { kind: 'block', type: OPERATOR_KEY.TEXT_INPUT },
      {
        kind: 'block',
        type: OPERATOR_KEY.MATH_OPERATOR,
        inputs: {
          A: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          },
          B: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: OPERATOR_KEY.MOD,
        inputs: {
          A: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 10 }
            }
          },
          B: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 3 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: OPERATOR_KEY.RANDOM,
        inputs: {
          FROM: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 1 }
            }
          },
          TO: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 10 }
            }
          }
        }
      },

      // Logic
      { kind: 'block', type: OPERATOR_KEY.TRUE },
      { kind: 'block', type: OPERATOR_KEY.FALSE },
      {
        kind: 'block',
        type: OPERATOR_KEY.AND,
        inputs: {
          A: {
            shadow: {
              type: 'operator_false',
              fields: {}
            }
          },
          B: {
            shadow: {
              type: 'operator_false',
              fields: {}
            }
          }
        }
      },
      {
        kind: 'block',
        type: OPERATOR_KEY.OR,
        inputs: {
          A: {
            shadow: {
              type: 'operator_false',
              fields: {}
            }
          },
          B: {
            shadow: {
              type: 'operator_false',
              fields: {}
            }
          }
        }
      },
      {
        kind: 'block',
        type: OPERATOR_KEY.NOT,
        inputs: {
          A: {
            shadow: {
              type: 'operator_false',
              fields: {}
            }
          }
        }
      },

      // So sánh
      {
        kind: 'block',
        type: OPERATOR_KEY.EQUALS,
        inputs: {
          A: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          },
          B: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: OPERATOR_KEY.GT,
        inputs: {
          A: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          },
          B: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: OPERATOR_KEY.LT,
        inputs: {
          A: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          },
          B: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: OPERATOR_KEY.GTE,
        inputs: {
          A: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          },
          B: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: OPERATOR_KEY.LTE,
        inputs: {
          A: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          },
          B: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 0 }
            }
          }
        }
      },

      // Chuỗi
      {
        kind: 'block',
        type: OPERATOR_KEY.JOIN,
        inputs: {
          A: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultHelloValue2 }
            }
          },
          B: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultWorldValue }
            }
          }
        }
      },
      {
        kind: 'block',
        type: OPERATOR_KEY.LETTER_OF,
        inputs: {
          LETTER: {
            shadow: {
              type: 'operator_number_input',
              fields: { NUM: 1 }
            }
          },
          TEXT: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultHelloValue2 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: OPERATOR_KEY.LENGTH,
        inputs: {
          TEXT: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultHelloValue2 }
            }
          }
        }
      },
      {
        kind: 'block',
        type: OPERATOR_KEY.CONTAINS,
        inputs: {
          TEXT: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultHelloWorldValue }
            }
          },
          SUB: {
            shadow: {
              type: 'operator_text_input',
              fields: { TEXT: t.ui.defaultWorldValue }
            }
          }
        }
      },

      // Math helpers
      { kind: 'block', type: OPERATOR_KEY.ABS },
      { kind: 'block', type: OPERATOR_KEY.SQRT },
      { kind: 'block', type: OPERATOR_KEY.FLOOR },
      { kind: 'block', type: OPERATOR_KEY.CEIL },
      { kind: 'block', type: OPERATOR_KEY.ROUND },
    ],
  };
};
