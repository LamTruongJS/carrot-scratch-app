// Block colors constants
export const BLOCK_COLORS = {
  MOTION: '#4C97FF',
  LOOKS: '#9966FF',
  SOUND: '#CF63CF',
  EVENTS: '#FFBF00',
  CONTROL: '#FFAB19',
  SENSING: '#5CB1D6',
  OPERATOR: '#59C059',
  VARIABLES: '#FF8C1A',
  NOT_READY: '#cccccc',
} as const;


// Enhanced workspace configuration for smoother drag operations
export const WORKSPACE_CONFIG = {
  grid: {
    spacing: 0,
    length: 3,
    colour: '#ccc',
    snap: true,
  },
  zoom: {
    controls: true,
    wheel: false,
    startScale: 0.7, // Reduced from 1.0 to make blocks appear smaller initially
    maxScale: 2,     // Reduced from 3
    minScale: 0.3,   // Increased from 0.3 to prevent too small blocks
    scaleSpeed: 1.2, // Reduced from 1.2 for more gradual zoom
  },
  readOnly: false,
  trashcan: true,
  scrollbars: false,
  // Enhanced drag and drop settings
  move: {
    scrollbars: true,
    drag: true,
    wheel: true,
  },
  // Optimizations for smooth dragging
  sounds: false,
  oneBasedIndex: false,
  horizontalLayout: false,
  toolboxPosition: 'start',
  // Reduce lag during drag operations
  maxTrashcanContents: 32,
  // Improve drag performance
  renderer: 'zelos', // Use modern renderer for better performance
  // Optimize block rendering during drag
  dragRadius: 5, // Pixels to drag before starting drag operation
} as const;

// Enhanced custom CSS styles for smoother interactions
export const CUSTOM_STYLES = `
  .blocklyFlyout {
    overflow: hidden !important;
  }
  .blocklyFlyoutBackground {
    
  }
  .blocklyScrollbarVertical,
  .blocklyScrollbarHorizontal {
    display: none !important;
  }
  
  /* Smooth drag animations */
  .blocklyDraggable {
    transition: none !important; /* Remove transitions during drag for better performance */
  }
  
  .blocklyDragging {
    opacity: 0.8;
    transform-origin: center center;
  }
  
  /* Improve toolbox interactions */
  .blocklyToolboxDiv {
    user-select: none;
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
  }
  
  /* Optimize flyout for smoother scrolling */
  .blocklyFlyout .blocklyScrollbarVertical,
  .blocklyFlyout .blocklyScrollbarHorizontal {
    display: block !important;
    opacity: 0.3;
    transition: opacity 0.2s ease;
  }
  
  .blocklyFlyout:hover .blocklyScrollbarVertical,
  .blocklyFlyout:hover .blocklyScrollbarHorizontal {
    opacity: 0.7;
  }
  
  /* Smooth connection highlights */
  .blocklyHighlightedConnectionPath {
    stroke-width: 4px;
    stroke: #fc3 !important;
    fill: none;
    animation: connection-pulse 0.5s ease-in-out infinite alternate;
  }
  
  @keyframes connection-pulse {
    0% { stroke-width: 4px; opacity: 0.8; }
    100% { stroke-width: 6px; opacity: 1; }
  }
  
  /* Improve block shadows during drag */
  .blocklyBlockCanvas .blocklyDragging {
    filter: drop-shadow(3px 3px 6px rgba(0, 0, 0, 0.3));
  }
  
  /* Smoother workspace interactions */
  .blocklyMainWorkspaceScrollbar {
    opacity: 0.5;
    transition: opacity 0.3s ease;
  }
  
  .blocklyMainWorkspaceScrollbar:hover {
    opacity: 1;
  }
  
  /* Scratch-style operator block styling */
  .blocklyBlockCanvas .blocklyBlock[data-type*="operator"] {
    border-radius: 8px !important;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1) !important;
  }
  
  /* Scratch-style input fields */
  .blocklyFieldNumber,
  .blocklyFieldTextInput {
    border-radius: 4px !important;
    border: 1px solid #ccc !important;
    padding: 2px 4px !important;
    font-size: 12px !important;
  }
  
  .blocklyFieldNumber:focus,
  .blocklyFieldTextInput:focus {
    border-color: #4C97FF !important;
    box-shadow: 0 0 0 2px rgba(76, 151, 255, 0.2) !important;
  }
  
  /* Scratch-style dropdown fields */
  .blocklyFieldDropdown {
    border-radius: 4px !important;
    border: 1px solid #ccc !important;
    background: white !important;
    min-height: 20px !important;
  }
  
  .blocklyFieldDropdown:hover {
    border-color: #4C97FF !important;
  }
  
  /* Scratch-style block connections */
  .blocklyBlockCanvas .blocklyBlock[data-type*="operator"] .blocklyConnection {
    border-radius: 50% !important;
  }
  
  /* Scratch-style block text */
  .blocklyBlockCanvas .blocklyBlock[data-type*="operator"] .blocklyText {
    font-family: 'Helvetica Neue', Arial, sans-serif !important;
    font-weight: 500 !important;
  }
  
`;

export const KEY_MAPPINGS = {
  space: ['space', ' '],
  arrowleft: ['arrowleft', 'left'],
  arrowright: ['arrowright', 'right'],
  arrowup: ['arrowup', 'up'],
  arrowdown: ['arrowdown', 'down'],
  enter: ['enter', 'return'],
  any: ['any', 'any key', 'anykey'],
  a: ['keya', 'a'],
  b: ['keyb', 'b'],
  c: ['keyc', 'c'],
  d: ['keyd', 'd'],
  e: ['keye', 'e'],
  f: ['keyf', 'f'],
  g: ['keyg', 'g'],
  h: ['keyh', 'h'],
  i: ['keyi', 'i'],
  j: ['keyj', 'j'],
  k: ['keyk', 'k'],
  l: ['keyl', 'l'],
  m: ['keym', 'm'],
  n: ['keyn', 'n'],
  o: ['keyo', 'o'],
  p: ['keyp', 'p'],
  q: ['keyq', 'q'],
  r: ['keyr', 'r'],
  s: ['keys', 's'],
  t: ['keyt', 't'],
  u: ['keyu', 'u'],
  v: ['keyv', 'v'],
  w: ['keyw', 'w'],
  x: ['keyx', 'x'],
  y: ['keyy', 'y'],
  z: ['keyz', 'z'],
};

// Drag and drop performance constants
export const DRAG_CONFIG = {
  SAVE_DEBOUNCE_MS: 500,       // Delay before saving after drag ends
  LOAD_DEFER_MS: 250,          // Delay when deferring load during drag
  PROGRAMMATIC_DELAY_MS: 300,  // Delay after programmatic operations
  RESIZE_DEBOUNCE_MS: 100,     // Delay for workspace resize operations
  DRAG_END_DELAY_MS: 100,      // Delay after drag ends before cleanup
  MIN_DRAG_DISTANCE: 5,        // Minimum pixels to consider a drag operation
} as const;

// Constants cho dropdown options
export const KEY_OPTIONS: [string, string][] = [
  ['space', 'space'],
  ['left arrow', 'ArrowLeft'],
  ['right arrow', 'ArrowRight'],
  ['up arrow', 'ArrowUp'],
  ['down arrow', 'ArrowDown'],
  ['enter', 'enter'],
  ['any key', 'any'],
  ['a', 'a'],
  ['b', 'b'],
  ['c', 'c'],
  ['d', 'd'],
  ['e', 'e'],
  ['f', 'f'],
  ['g', 'g'],
  ['h', 'h'],
  ['i', 'i'],
  ['j', 'j'],
  ['k', 'k'],
  ['l', 'l'],
  ['m', 'm'],
  ['n', 'n'],
  ['o', 'o'],
  ['p', 'p'],
  ['q', 'q'],
  ['r', 'r'],
  ['s', 's'],
  ['t', 't'],
  ['u', 'u'],
  ['v', 'v'],
  ['w', 'w'],
  ['x', 'x'],
  ['y', 'y'],
  ['z', 'z'],
];

export const MOTION_KEY = {
  MOVE_STEP: 'motion_movesteps',
  TURN_RIGHT: 'motion_turnright',
  TURN_LEFT: 'motion_turnleft',
  GOTO_DROPDOWN: 'motion_goto_dropdown',
  GOTO_XY: 'motion_gotoxy',
  GLIDE_TO_DROPDOWN: 'motion_glideto_dropdown',
  GLIDE_TO_XY: 'motion_glideto_xy',
  POINT_IN_DIRECTION: 'motion_pointindirection',
  POINT_TO_WARDS: 'motion_pointtowards',
  CHANGE_X_BY: 'motion_changexby',
  SET_X: 'motion_setx',
  CHANGE_Y_BY: 'motion_changeyby',
  SET_Y: 'motion_sety',
  SET_ROTATION_STYLE: 'motion_setrotationstyle',
  IF_ON_EDGE_BOUNCE: 'motion_ifonedgebounce',
  X_POSITION: 'motion_x_position',
  Y_POSITION: 'motion_y_position',
  DIRECTION: 'motion_direction',
};

export const EVENT_KEY = {
  WHEN_FLAG_CLICKED: 'event_whenflagclicked',
  WHEN_KEY_PRESSED: 'event_whenkeypressed',
  WHEN_THIS_SPRITE_CLICKED: 'event_whenthisspriteclicked',
  WHEN_BACKDROP_SWITCHES_TO: 'event_whenbackdropswitchesto',
  WHEN_LOUDNESS_GREATER: 'event_whenloudnessgreater',
  WHEN_RECEIVE: 'event_whenireceive',
  WHEN_BROADCAST: 'event_broadcast',
  WHEN_BROADCAST_AND_WAIT: 'event_broadcastandwait',
};

export const LOOKS_KEY = {
  SAY_FOR_SECONDS: 'looks_sayforsecs',
  SAY: 'looks_say',
  THINK_FOR_SECONDS: 'looks_thinkforsecs',
  THINK: 'looks_think',
  SWITCH_COSTUME_TO: 'looks_switchcostumeto',
  NEXT_COSTUME: 'looks_nextcostume',
  SWITCH_BACK_DROP_TO: 'looks_switchbackdropto',
  NEXT_BACKDROP: 'looks_nextbackdrop',
  CHANGE_SIZE_BY: 'looks_changesizeby',
  SET_SIZE_TO: 'looks_setsizeto',
  SHOW: 'looks_show',
  HIDE: 'looks_hide',
  SIZE: 'looks_size',
};

export const CONTROL_KEY = {
  WAIT: 'control_wait',
  REPEAT: 'control_repeat',
  FOREVER: 'control_forever',
  IF: 'control_if',
  IF_ELSE: 'control_if_else',
  WAIT_UNTIL: 'control_waituntil',
  REPEAT_UNTIL: 'control_repeatuntil',
  STOP: 'control_stop',
};

export const SENSING_KEY = {
  TOUCH_OBJECT: 'sensing_touchingobject',
  KEY_PRESS: 'sensing_keypressed',
  MOUSE_DOWN: 'sensing_mousedown',
  MOUSE_X: 'sensing_mousex',
  MOUSE_Y: 'sensing_mousey',
  ASK_AND_WAIT: 'sensing_askandwait',
  ANSWER: 'sensing_answer',
  LOUDNESS: 'sensing_loudness',
  TIMER: 'sensing_timer',
  RESET_TIMER: 'sensing_resettimer',
  CURRENT: 'sensing_current',
};

export const SOUND_KEY = {
  PLAY: 'sound_play',
  PLAY_UNTIL_DONE: 'sound_playuntildone',
  STOP_ALL_SOUNDS: 'sound_stopallsounds',
  CHANGE_VOLUME_BY: 'sound_change_volume_by',
  SET_VOLUME_TO: 'sound_set_volume_to',
  GET_VOLUME: 'sound_get_volume',
  CHANGE_PITCH_BY: 'sound_change_pitch_by',
  SET_PITCH_TO: 'sound_set_pitch_to',
  CHANGE_PAN_BY: 'sound_change_pan_by',
  SET_PAN_TO: 'sound_set_pan_to',
};

export const OPERATOR_KEY = {
  MATH_OPERATOR: 'operator_math_operator',
  NUMBER_INPUT: 'operator_number_input',
  TEXT_INPUT: 'operator_text_input',

  ADD: 'operator_add',
  SUBTRACT: 'operator_subtract',
  MULTIPLY: 'operator_multiply',
  DIVIDE: 'operator_divide',
  MOD: 'operator_mod',
  RANDOM: 'operator_random',
  POWER: 'operator_power',

  AND: 'operator_and',
  OR: 'operator_or',
  NOT: 'operator_not',

  EQUALS: 'operator_equals',
  GT: 'operator_gt',
  LT: 'operator_lt',
  GTE: 'operator_gte',
  LTE: 'operator_lte',

  JOIN: 'operator_join',
  LETTER_OF: 'operator_letter_of',
  LENGTH: 'operator_length',
  CONTAINS: 'operator_contains',
  ABS: 'operator_abs',
  SQRT: 'operator_sqrt',
  FLOOR: 'operator_floor',
  CEIL: 'operator_ceil',
  ROUND: 'operator_round',

  // Additional Scratch-style blocks
  TRUE: 'operator_true',
  FALSE: 'operator_false',
};

export const VARIABLES_KEY = {
  MAKE_VARIABLE: 'variables_make_variable',
  MAKE_LIST: 'variables_make_list',
  SET_VARIABLE: 'variables_set',
  CHANGE_VARIABLE: 'variables_change',
  SHOW_VARIABLE: 'variables_show',
  HIDE_VARIABLE: 'variables_hide',
  VARIABLE_VALUE: 'variables_get',
  LIST_ADD: 'data_addtolist',
  LIST_DELETE: 'data_deleteoflist',
  LIST_INSERT: 'data_insertatlist',
  LIST_REPLACE: 'data_replaceitemoflist',
  LIST_ITEM: 'data_itemoflist',
  LIST_LENGTH: 'data_lengthoflist',
  LIST_CONTAINS: 'data_listcontainsitem',
  SHOW_LIST: 'data_showlist',
  HIDE_LIST: 'data_hidelist',
};