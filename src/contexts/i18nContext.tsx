import React, { createContext, useContext, useState, useEffect } from 'react';

// Supported languages
export type Language = 'en' | 'vi';

// Translation interface
export interface Translations {
  // Header
  header: {
    settings: string;
    language: string;
    file: string;
    new: string;
    load: string;
    loadFromComputer: string;
    save: string;
    saveToComputer: string;
    tutorials: string;
  };
  // Tabs
  tabs: {
    code: string;
    costumes: string;
    sounds: string;
  };
  // Code controls
  code: {
    run: string;
    stop: string;
    clear: string;
    save: string;
    load: string;
    projectName: string;
    untitledProject: string;
  };
  // Common
  common: {
    yes: string;
    no: string;
    cancel: string;
    confirm: string;
    delete: string;
    edit: string;
    add: string;
    remove: string;
    close: string;
    loading: string;
  };
  // Sprite/Stage controls
  sprite: {
    name: string;
    position: string;
    size: string;
    direction: string;
    show: string;
    hide: string;
    visible: string;
    hidden: string;
    ready: string;
    running: string;
    sprites: string;
    stage: string;
    noSpritesYet: string;
    variables: string;
  };
  // Blockly categories
  blockly: {
    categories: {
      motion: string;
      looks: string;
      sound: string;
      events: string;
      control: string;
      sensing: string;
      operators: string;
      variables: string;
    };
    // Block text translations
    blocks: {
      // Motion blocks
      move: string;
      steps: string;
      turn: string;
      degrees: string;
      goTo: string;
      pointInDirection: string;
      pointTowards: string;
      changeXBy: string;
      setXTo: string;
      changeYBy: string;
      setYTo: string;
      xPosition: string;
      yPosition: string;
      x: string;
      y: string;
      direction: string;
      glide: string;
      secsTo: string;
      setRotationStyle: string;
      leftRight: string;
      dontRotate: string;
      allAround: string;
      ifOnEdgeBounce: string;
      // Looks blocks
      say: string;
      for: string;
      seconds: string;
      think: string;
      hello: string;
      hmm: string;
      show: string;
      hide: string;
      switchCostumeTo: string;
      nextCostume: string;
      switchBackdropTo: string;
      nextBackdrop: string;
      changeSizeBy: string;
      setSizeTo: string;
      size: string;
      costume: string;
      backdrop: string;
      previousBackdrop: string;
      randomBackdrop: string;
      percent: string;
      // Control blocks
      wait: string;
      repeat: string;
      forever: string;
      if: string;
      then: string;
      else: string;
      waitUntil: string;
      repeatUntil: string;
      stop: string;
      stopAll: string;
      stopThisScript: string;
      stopOtherScripts: string;
      stopTooltip: string;
      // Event blocks
      whenFlagClicked: string;
      whenKeyPressed: string;
      whenThisSpriteClicked: string;
      whenBackdropSwitchesTo: string;
      whenGreaterThan: string;
      broadcast: string;
      broadcastAndWait: string;
      whenIReceive: string;
      when: string;
      keyPressed: string;
      whenLoudnessGreater: string;
      andWait: string;
      message: string;
      // Sensing blocks
      touching: string;
      touchingColor: string;
      distanceTo: string;
      ask: string;
      askAndWait: string;
      answer: string;
      keyPressedSensing: string;
      mouseDown: string;
      mouseX: string;
      mouseY: string;
      key: string;
      // Sound blocks
      playSound: string;
      playSoundUntilDone: string;
      stopAllSounds: string;
      changeVolumeBy: string;
      setVolumeTo: string;
      volume: string;
      untilDone: string;
      changePitchBy: string;
      setPitchTo: string;
      changePanBy: string;
      setPanTo: string;
      // Operator blocks  
      add: string;
      subtract: string;
      multiply: string;
      divide: string;
      pickRandom: string;
      to: string;
      lessThan: string;
      equals: string;
      greaterThan: string;
      and: string;
      or: string;
      not: string;
      join: string;
      letterOf: string;
      lengthOf: string;
      contains: string;
      mod: string;
      round: string;
      random: string;
      mousePointer: string;
      edge: string;
      anyKey: string;
      space: string;
      of: string;
      loudness: string;
      timer: string;
      resetTimer: string;
      current: string;
      year: string;
      month: string;
      date: string;
      dayOfWeek: string;
      hour: string;
      minute: string;
      second: string;
      // Variables blocks
      set: string;
      change: string;
      showVar: string;
      hideVar: string;
      myVariable: string;
      myList: string;
      item: string;
      first: string;
      last: string;
      all: string;
      randomVar: string;
      any: string;
      ofList: string;
      toList: string;
      at: string;
      with: string;
      ofVar: string;
      list: string;
      lengthVar: string;
      containsVar: string;
      by: string;
      toVar: string;
      addVar: string;
      deleteVar: string;
      insert: string;
      replace: string;
      makeVariable: string;
      makeList: string;
      makeVariableTooltip: string;
      makeListTooltip: string;
      nameCannotBeEmpty: string;
      variableNameExists: string;
      setVariableTooltip: string;
      changeVariableTooltip: string;
      showVariableTooltip: string;
      hideVariableTooltip: string;
      variableValueTooltip: string;
      addToListTooltip: string;
      deleteFromListTooltip: string;
      insertToListTooltip: string;
      replaceInListTooltip: string;
      getItemFromListTooltip: string;
      listLengthTooltip: string;
      listContainsTooltip: string;
      showListTooltip: string;
      hideListTooltip: string;
    };
  };
  // Costumes page
  costumes: {
    noSpriteSelected: string;
    selectSprite: string;
    costumeEditor: string;
    current: string;
    add: string;
    transform: string;
    effects: string;
    display: string;
    scale: string;
    rotation: string;
    flip: string;
    horizontal: string;
    vertical: string;
    opacity: string;
    brightness: string;
    tint: string;
    layer: string;
    blendMode: string;
    normal: string;
    multiply: string;
    screen: string;
    overlay: string;
    softLight: string;
    hardLight: string;
    colorDodge: string;
    colorBurn: string;
    reset: string;
    fit: string;
    editCostumeName: string;
    deleteCostume: string;
    cancel: string;
    delete: string;
    enterCostumeName: string;
    close: string;
    save: string;
    nameCannotBeEmpty: string;
    costumeNameExists: string;
    deleteCostumeConfirm: string;
    actionCannotBeUndone: string;
    noCostumeSelected: string;
    selectCostumeFromLeft: string;
    original: string;
    pixelArt: string;
    small: string;
    medium: string;
    large: string;
  };
  // Sounds page
  sounds: {
    noSpriteSelected: string;
    selectSprite: string;
    soundEditor: string;
    currentSound: string;
    addSound: string;
    fromLibrary: string;
    recordSound: string;
    noSoundSelected: string;
    selectSoundFromLeft: string;
    deleteSound: string;
    deleteSoundConfirm: string;
    format: string;
    duration: string;
    unknown: string;
  };
  // Additional UI elements
  ui: {
    noSpriteSelected: string;
    addSprite: string;
    noSprite: string;
    submit: string;
    enter: string;
    search: string;
    preview: string;
    expand: string;
    shrink: string;
    previous: string;
    next: string;
    current: string;
    stopAllScripts: string;
    resetSprite: string;
    currentSpriteLabel?: string;
    runningLabel?: string;
    stoppingLabel?: string;
    angleLabel?: string;
    statusLabel?: string;
    movingLabel?: string;
    idleLabel?: string;
    enterVariableName: string;
    newVariableName: string;
    global: string;
    sprite: string;
    deleteVariable: string;
    areYouSureDelete: string;
    enterNewName: string;
    enterName: string;
    searchCostumes: string;
    searchSounds: string;
    searchTutorials: string;
    searchBackdrops: string;
    deleteBackdrop: string;
    noTutorialsFound: string;
    tryAdjustingSearch: string;
    // Library dialogs
    tutorials: string;
    sounds: string;
    sprites: string;
    backdrops: string;
    costumes: string;
    all: string;
    basic: string;
    intermediate: string;
    advanced: string;
    prompts: string;
    gettingStarted: string;
    noItemsFound: string;
    tryAdjustingFilters: string;
    back: string;
    // Record Sound Dialog
    recordSound: string;
    microphonePermission: string;
    microphonePermissionDenied: string;
    microphonePermissionDeniedMessage: string;
    cancel: string;
    startRecording: string;
    stopRecording: string;
    play: string;
    pause: string;
    save: string;
    soundName: string;
    enterSoundName: string;
    clickStartRecording: string;
    recording: string;
    clickStopRecording: string;
    playToPreview: string;
    tryAgain: string;
    reRecord: string;
    // Add Item Dropdown
    addFromLibrary: string;
    uploadFromFile: string;
    uploadSprite: string;
    uploadBackdrop: string;
    selectImageFile: string;
    clickToSelectOrDragImage: string;
    supportsFormats: string;
    name: string;
    uploading: string;
    // Variable Dialog
    variableName: string;
    myVariable: string;
    for: string;
    forAllSprites: string;
    forAllSpritesDescription: string;
    forThisSpriteOnly: string;
    forThisSpriteOnlyDescription: string;
    // Variable Delete Dialog
    variableNotUsed: string;
    variableNotUsedDescription: string;
    variableUsedIn: string;
    places: string;
    currentSprite: string;
    otherSprites: string;
    usages: string;
    across: string;
    globalVariableWarning: string;
    spriteVariableWarning: string;
    // Variable Dialog Error Messages
    invalidVariableName: string;
    failedToCreateVariable: string;
    // Variable Validation Error Messages
    variableAlreadyExistsGlobal: string;
    variableAlreadyExistsSprite: string;
    variableAlreadyExistsThisSprite: string;
    variableNameCannotBeEmpty: string;
    variableNameTooLong: string;
    variableNameInvalidCharacters: string;
    // Variable Block Dropdown
    renameVariable: string;
    cannotDeleteDefaultVariable: string;
    // Block Default Values
    defaultNumberValue: string;
    defaultTextValue: string;
    defaultTrueValue: string;
    defaultFalseValue: string;
    defaultHelloValue: string;
    defaultHmmValue: string;
    defaultMessageValue: string;
    defaultHelloValue2: string;
    defaultWorldValue: string;
    defaultHelloWorldValue: string;
    defaultAskQuestion: string;
    // Variable Default Values
    defaultVariableValue: string;
    // Math Functions
    abs: string;
    sqrt: string;
    floor: string;
    ceiling: string;
    round: string;
    // Tutorials library

  };
  // Tutorials
  tutorials: {
    gettingStarted: string;
    addBackdrop: string;
    addSprite: string;
    useArrowKeys: string;
    changeSize: string;
    glideAround: string;
    makeItSpin: string;
    recordASound: string;
    hideAndShow: string;
    makeItFly: string;
    makeMusic: string;
    animateAName: string;
    animateACharacter: string;
    createAStory: string;
    imagineAWorld: string;
    pongGame: string;
    makeAClickerGame: string;
    makeAChaseGame: string;
    codeACartoon: string;
    animateAnAdventureGame: string;
    noInstructionsAvailable: string;
  };
}

// Translation data
const translations: Record<Language, Translations> = {
  en: {
    header: {
      settings: 'Settings',
      language: 'Language',
      file: 'File',
      new: 'New',
      load: 'Load',
      loadFromComputer: 'Load from your computer',
      save: 'Save',
      saveToComputer: 'Save to your computer',
      tutorials: 'Tutorials',
    },
    tabs: {
      code: 'Code',
      costumes: 'Costumes',
      sounds: 'Sounds',
    },
    code: {
      run: 'Run',
      stop: 'Stop',
      clear: 'Clear',
      save: 'Save',
      load: 'Load',
      projectName: 'Project Name',
      untitledProject: 'Untitled Project',
    },
    common: {
      yes: 'Yes',
      no: 'No',
      cancel: 'Cancel',
      confirm: 'Confirm',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      remove: 'Remove',
      close: 'Close',
      loading: 'Loading data...',
    },
    sprite: {
      name: 'Name',
      position: 'Position',
      size: 'Size',
      direction: 'Dir',
      show: 'Show',
      hide: 'Hide',
      visible: 'Visible',
      hidden: 'Hidden',
      ready: 'Ready',
      running: 'Running',
      sprites: 'Sprites',
      stage: 'Stage',
      noSpritesYet: 'No sprites added yet',
      variables: 'Variables',
    },
    blockly: {
      categories: {
        motion: 'Motion',
        looks: 'Looks',
        sound: 'Sound',
        events: 'Events',
        control: 'Control',
        sensing: 'Sensing',
        operators: 'Operators',
        variables: 'Variables',
      },
      blocks: {
        // Motion blocks
        move: 'move',
        steps: 'steps',
        turn: 'turn',
        degrees: 'degrees',
        goTo: 'go to',
        pointInDirection: 'point in direction',
        pointTowards: 'point towards',
        changeXBy: 'change x by',
        setXTo: 'set x to',
        changeYBy: 'change y by',
        setYTo: 'set y to',
        xPosition: 'x position',
        yPosition: 'y position',
        x: 'x',
        y: 'y',
        direction: 'direction',
        glide: 'glide',
        secsTo: 'secs to',
        setRotationStyle: 'set rotation style',
        leftRight: 'left-right',
        dontRotate: "don't rotate",
        allAround: 'all around',
        ifOnEdgeBounce: 'if on edge, bounce',
        // Looks blocks
        say: 'say',
        for: 'for',
        seconds: 'seconds',
        think: 'think',
        hello: 'Hello!',
        hmm: 'Hmm...',
        show: 'show',
        hide: 'hide',
        switchCostumeTo: 'switch costume to',
        nextCostume: 'next costume',
        switchBackdropTo: 'switch backdrop to',
        nextBackdrop: 'next backdrop',
        changeSizeBy: 'change size by',
        setSizeTo: 'set size to',
        size: 'size',
        costume: 'costume',
        backdrop: 'backdrop',
        previousBackdrop: 'previous backdrop',
        randomBackdrop: 'random backdrop',
        percent: '%',
        // Control blocks
        wait: 'wait',
        repeat: 'repeat',
        forever: 'forever',
        if: 'if',
        then: 'then',
        else: 'else',
        waitUntil: 'wait until',
        repeatUntil: 'repeat until',
        stop: 'stop',
        stopAll: 'all',
        stopThisScript: 'this script',
        stopOtherScripts: 'other scripts in sprite',
        stopTooltip: 'Stop scripts',
        // Event blocks
        whenFlagClicked: 'when flag clicked',
        whenKeyPressed: 'when key pressed',
        whenThisSpriteClicked: 'when this sprite clicked',
        whenBackdropSwitchesTo: 'when backdrop switches to',
        whenGreaterThan: 'when greater than',
        broadcast: 'broadcast',
        broadcastAndWait: 'broadcast and wait',
        whenIReceive: 'when I receive',
        when: 'when',
        keyPressed: 'key pressed',
        whenLoudnessGreater: 'when loudness >',
        andWait: 'and wait',
        message: 'message1',
        // Sensing blocks
        touching: 'touching',
        touchingColor: 'touching color',
        distanceTo: 'distance to',
        ask: 'ask',
        askAndWait: 'ask and wait',
        answer: 'answer',
        keyPressedSensing: 'key pressed?',
        mouseDown: 'mouse down?',
        mouseX: 'mouse x',
        mouseY: 'mouse y',
        key: 'key',
        // Sound blocks
        playSound: 'play sound',
        playSoundUntilDone: 'play sound until done',
        stopAllSounds: 'stop all sounds',
        changeVolumeBy: 'change volume by',
        setVolumeTo: 'set volume to',
        volume: 'volume',
        untilDone: 'until done',
        changePitchBy: 'change pitch by',
        setPitchTo: 'set pitch to',
        changePanBy: 'change pan left/right by',
        setPanTo: 'set pan left/right to',
        // Operator blocks
        add: '+',
        subtract: '-',
        multiply: '*',
        divide: '/',
        pickRandom: 'pick random',
        to: 'to',
        lessThan: '<',
        equals: '=',
        greaterThan: '>',
        and: 'and',
        or: 'or',
        not: 'not',
        join: 'join',
        letterOf: 'letter of',
        lengthOf: 'length of',
        contains: 'contains',
        mod: 'mod',
        round: 'round',
        random: 'random position',
        mousePointer: 'mouse-pointer',
        edge: 'edge',
        anyKey: 'any',
        space: 'space',
        of: 'of',
        loudness: 'loudness',
        timer: 'timer',
        resetTimer: 'reset timer',
        current: 'current',
        year: 'year',
        month: 'month',
        date: 'date',
        dayOfWeek: 'day of week',
        hour: 'hour',
        minute: 'minute',
        second: 'second',
        // Variables blocks
        set: 'set',
        change: 'change',
        showVar: 'show',
        hideVar: 'hide',
        myVariable: 'my variable',
        myList: 'my list',
        item: 'item',
        first: 'first',
        last: 'last',
        all: 'all',
        randomVar: 'random',
        any: 'any',
        ofList: 'of list',
        toList: 'to list',
        at: 'at',
        with: 'with',
        ofVar: 'of',
        list: 'list',
        lengthVar: 'length',
        containsVar: 'contains',
        by: 'by',
        toVar: 'to',
        addVar: 'add',
        deleteVar: 'delete',
        insert: 'insert',
        replace: 'replace',
        makeVariable: 'Make a Variable',
        makeList: 'Make a List',
        makeVariableTooltip: 'Create a new variable',
        makeListTooltip: 'Create a new list',
        nameCannotBeEmpty: 'Name cannot be empty',
        variableNameExists: 'A variable with this name already exists',
        setVariableTooltip: 'Set a variable to a value',
        changeVariableTooltip: 'Change a variable by a value',
        showVariableTooltip: 'Show a variable on the stage',
        hideVariableTooltip: 'Hide a variable from the stage',
        variableValueTooltip: 'Get the value of a variable',
        addToListTooltip: 'Add an item to a list',
        deleteFromListTooltip: 'Delete an item from a list',
        insertToListTooltip: 'Insert an item into a list at a specific position',
        replaceInListTooltip: 'Replace an item in a list',
        getItemFromListTooltip: 'Get an item from a list',
        listLengthTooltip: 'Get the length of a list',
        listContainsTooltip: 'Check if a list contains an item',
        showListTooltip: 'Show a list on the stage',
        hideListTooltip: 'Hide a list from the stage',
      },
    },
    // Costumes page
    costumes: {
      noSpriteSelected: 'No sprite selected',
      selectSprite: 'Select a sprite to edit its costumes',
      costumeEditor: 'Costume Editor',
      current: 'Current',
      add: 'Add',
      transform: 'Transform',
      effects: 'Effects',
      display: 'Display',
      scale: 'Scale',
      rotation: 'Rotation',
      flip: 'Flip',
      horizontal: 'Horizontal',
      vertical: 'Vertical',
      opacity: 'Opacity',
      brightness: 'Brightness',
      tint: 'Tint',
      layer: 'Layer (Z-Index)',
      blendMode: 'Blend Mode',
      normal: 'Normal',
      multiply: 'Multiply',
      screen: 'Screen',
      overlay: 'Overlay',
      softLight: 'Soft Light',
      hardLight: 'Hard Light',
      colorDodge: 'Color Dodge',
      colorBurn: 'Color Burn',
      reset: 'Reset',
      fit: 'Fit',
      editCostumeName: 'Edit Costume Name',
      deleteCostume: 'Delete Costume?',
      cancel: 'Cancel',
      delete: 'Delete',
      enterCostumeName: 'Enter costume name...',
      close: 'Close',
      save: 'Save',
      nameCannotBeEmpty: 'Name cannot be empty',
      costumeNameExists: 'A costume with this name already exists',
      deleteCostumeConfirm: 'Are you sure you want to delete this costume? This action cannot be undone.',
      actionCannotBeUndone: 'This action cannot be undone.',
      noCostumeSelected: 'No costume selected',
      selectCostumeFromLeft: 'Select a costume from the left panel',
      original: 'Original',
      pixelArt: 'Pixel Art',
      small: 'Small',
      medium: 'Medium',
      large: 'Large',
    },
    // Sounds page
    sounds: {
      noSpriteSelected: 'No sprite selected',
      selectSprite: 'Select a sprite to edit its sounds',
      soundEditor: 'Sound Editor',
      currentSound: 'Current sound',
      addSound: 'Add Sound',
      fromLibrary: 'From Library',
      recordSound: 'Record Sound',
      noSoundSelected: 'No sound selected',
      selectSoundFromLeft: 'Select a sound from the left panel',
      deleteSound: 'Delete Sound?',
      deleteSoundConfirm: 'Are you sure you want to delete this sound? This action cannot be undone.',
      format: 'Format',
      duration: 'Duration',
      unknown: 'Unknown',
    },
    // Additional UI elements
    ui: {
      noSpriteSelected: 'No sprite selected',
      addSprite: 'Add Sprite',
      noSprite: 'No Sprite',
      submit: 'Submit',
      enter: 'Enter',
      search: 'Search',
      preview: 'Preview',
      expand: 'Expand',
      shrink: 'Shrink',
      previous: 'Previous',
      next: 'Next',
      current: 'Current',
      stopAllScripts: 'Stop all scripts in all sprites',
      resetSprite: 'Reset sprite to default position and properties',
      currentSpriteLabel: 'Current Sprite',
      runningLabel: 'Running',
      stoppingLabel: 'Stopping',
      // position is part of sprite keys
      angleLabel: 'Angle',
      // size moved to sprite keys
      // visible moved to sprite keys
      statusLabel: 'Status',
      movingLabel: 'Moving',
      idleLabel: 'Idle',
      enterVariableName: 'Enter variable name',
      newVariableName: 'New Variable Name',
      global: 'global',
      sprite: 'sprite',
      deleteVariable: 'Delete Variable',
      areYouSureDelete: 'Are you sure you want to delete the variable',
      enterNewName: 'Enter a new name for the',
      enterName: 'Enter name',
      searchCostumes: 'Search costumes',
      searchSounds: 'Search',
      searchTutorials: 'Search tutorials',
      searchBackdrops: 'Search',
      deleteBackdrop: 'Delete backdrop',
      noTutorialsFound: 'No tutorials found',
      tryAdjustingSearch: 'Try adjusting your search or category filter',
      // Library dialogs
      tutorials: 'Tutorials',
      sounds: 'Sounds',
      sprites: 'Sprites',
      backdrops: 'Backdrops',
      costumes: 'Costumes',
      all: 'All',
      basic: 'Basic',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
      prompts: 'Prompts',
      gettingStarted: 'Getting Started',
      noItemsFound: 'No items found',
      tryAdjustingFilters: 'Try adjusting your search or filters',
      back: 'Back',
      // Record Sound Dialog
      recordSound: 'Record Sound',
      microphonePermission: 'Microphone Permission',
      microphonePermissionDenied: 'Microphone Permission Denied',
      microphonePermissionDeniedMessage: 'Please allow microphone access to record sounds.',
      cancel: 'Cancel',
      startRecording: 'Start Recording',
      stopRecording: 'Stop Recording',
      play: 'Play',
      pause: 'Pause',
      save: 'Save',
      soundName: 'Sound Name:',
      enterSoundName: 'Enter sound name...',
      clickStartRecording: "Click 'Start Recording' to begin",
      recording: 'Recording... Click \'Stop Recording\' when finished',
      clickStopRecording: 'Click \'Stop Recording\' when finished',
      playToPreview: 'Play to preview, then save your recording',
      tryAgain: 'Try Again',
      reRecord: 'Re-record',
      // Add Item Dropdown
      addFromLibrary: 'Add from Library',
      uploadFromFile: 'Upload from File',
      uploadSprite: 'Upload Sprite',
      uploadBackdrop: 'Upload Backdrop',
      selectImageFile: 'Select Image File',
      clickToSelectOrDragImage: 'Click to select or drag and drop an image',
      supportsFormats: 'Supports: PNG, JPG, GIF, SVG',
      name: 'Name',
      uploading: 'Uploading...',
      // Variable Dialog
      variableName: 'Variable name:',
      myVariable: 'my variable',
      for: 'For:',
      forAllSprites: 'For all sprites',
      forAllSpritesDescription: 'This variable can be used by all sprites in the project',
      forThisSpriteOnly: 'For this sprite only',
      forThisSpriteOnlyDescription: 'This variable can only be used by the current sprite',
      // Variable Delete Dialog
      variableNotUsed: 'Variable',
      variableNotUsedDescription: 'is not used anywhere and can be safely deleted.',
      variableUsedIn: 'is used in',
      places: 'place(s)',
      currentSprite: 'Current sprite',
      otherSprites: 'Other sprites',
      usages: 'usage(s)',
      across: 'across',
      globalVariableWarning: '⚠️ This is a global variable. Deleting it will affect all sprites that use it.',
      spriteVariableWarning: '⚠️ This is a sprite-specific variable. Deleting it will only affect the current sprite.',
      // Variable Dialog Error Messages
      invalidVariableName: 'Invalid variable name',
      failedToCreateVariable: 'Failed to create variable',
      // Variable Validation Error Messages
      variableAlreadyExistsGlobal: 'already exists as a global variable',
      variableAlreadyExistsSprite: 'already exists in sprite',
      variableAlreadyExistsThisSprite: 'already exists in this sprite',
      variableNameCannotBeEmpty: 'Variable name cannot be empty',
      variableNameTooLong: 'Variable name must be 50 characters or less',
      variableNameInvalidCharacters: 'Variable name contains invalid characters',
      // Variable Block Dropdown
      renameVariable: 'Rename variable',
      cannotDeleteDefaultVariable: 'Cannot delete the default "my variable"',
      // Block Default Values
      defaultNumberValue: '0',
      defaultTextValue: 'hello',
      defaultTrueValue: 'true',
      defaultFalseValue: 'false',
      defaultHelloValue: 'Hello!',
      defaultHmmValue: 'Hmm...',
      defaultMessageValue: 'message1',
      defaultHelloValue2: 'hello',
      defaultWorldValue: 'world',
      defaultHelloWorldValue: 'hello world',
      defaultAskQuestion: 'What is your name?',
      // Variable Default Values
      defaultVariableValue: '0',
      // Math Functions
      abs: 'abs',
      sqrt: 'sqrt',
      floor: 'floor',
      ceiling: 'ceiling',
      round: 'round',
    },
    // Tutorials
    tutorials: {
      gettingStarted: 'Getting Started',
      addBackdrop: 'Add a Backdrop',
      addSprite: 'Add a Sprite',
      useArrowKeys: 'Use Arrow Keys',
      changeSize: 'Change Size',
      glideAround: 'Glide Around',
      makeItSpin: 'Make it Spin',
      recordASound: 'Record a Sound',
      hideAndShow: 'Hide and Show',
      makeItFly: 'Make it Fly',
      makeMusic: 'Make Music',
      animateAName: 'Animate a Name',
      animateACharacter: 'Animate a Character',
      createAStory: 'Create a Story',
      imagineAWorld: 'Imagine a World',
      pongGame: 'Pong Game',
      makeAClickerGame: 'Make a Clicker Game',
      makeAChaseGame: 'Make a Chase Game',
      codeACartoon: 'Code a Cartoon',
      animateAnAdventureGame: 'Animate an Adventure Game',
      noInstructionsAvailable: 'No instructions available.',
    },
  },
  vi: {
    header: {
      settings: 'Cài Đặt',
      language: 'Ngôn Ngữ',
      file: 'Tệp',
      new: 'Mới',
      load: 'Tải',
      loadFromComputer: 'Tải từ máy tính',
      save: 'Lưu',
      saveToComputer: 'Lưu vào máy tính',
      tutorials: 'Hướng Dẫn',
    },
    tabs: {
      code: 'Mã',
      costumes: 'Trang Phục',
      sounds: 'Âm Thanh',
    },
    code: {
      run: 'Chạy',
      stop: 'Dừng',
      clear: 'Xóa',
      save: 'Lưu',
      load: 'Tải',
      projectName: 'Tên Dự Án',
      untitledProject: 'Dự Án Chưa Đặt Tên',
    },
    common: {
      yes: 'Có',
      no: 'Không',
      cancel: 'Hủy',
      confirm: 'Xác Nhận',
      delete: 'Xóa',
      edit: 'Sửa',
      add: 'Thêm',
      remove: 'Xóa',
      close: 'Đóng',
      loading: 'Đang tải dữ liệu...',
    },
    sprite: {
      name: 'Tên',
      position: 'Vị Trí',
      size: 'Kích Thước',
      direction: 'Hướng',
      show: 'Hiển Thị',
      hide: 'Ẩn',
      visible: 'Hiển Thị',
      hidden: 'Đã Ẩn',
      ready: 'Sẵn Sàng',
      running: 'Đang Chạy',
      sprites: 'Nhân Vật',
      stage: 'Sân Khấu',
      noSpritesYet: 'Chưa có nhân vật nào',
      variables: 'Biến',
    },
    blockly: {
      categories: {
        motion: 'Chuyển Động',
        looks: 'Giao Diện',
        sound: 'Âm Thanh',
        events: 'Sự Kiện',
        control: 'Điều Khiển',
        sensing: 'Cảm Biến',
        operators: 'Phép Toán',
        variables: 'Biến',
      },
      blocks: {
        // Motion blocks
        move: 'di chuyển',
        steps: 'bước',
        turn: 'quay',
        degrees: 'độ',
        goTo: 'đi tới',
        pointInDirection: 'quay về hướng',
        pointTowards: 'quay về phía',
        changeXBy: 'thay đổi x',
        setXTo: 'đặt x thành',
        changeYBy: 'thay đổi y',
        setYTo: 'đặt y thành',
        xPosition: 'vị trí x',
        yPosition: 'vị trí y',
        x: 'x',
        y: 'y',
        direction: 'hướng',
        glide: 'lướt',
        secsTo: 'giây tới',
        setRotationStyle: 'đặt kiểu xoay',
        leftRight: 'trái-phải',
        dontRotate: 'không xoay',
        allAround: 'xoay tròn',
        ifOnEdgeBounce: 'nếu chạm cạnh, nảy',
        // Looks blocks
        say: 'nói',
        for: 'trong',
        seconds: 'giây',
        think: 'suy nghĩ',
        hello: 'Xin chào!',
        hmm: 'Hmm...',
        show: 'hiển thị',
        hide: 'ẩn',
        switchCostumeTo: 'đổi trang phục thành',
        nextCostume: 'trang phục tiếp theo',
        switchBackdropTo: 'đổi phông nền thành',
        nextBackdrop: 'phông nền tiếp theo',
        changeSizeBy: 'thay đổi kích thước',
        setSizeTo: 'đặt kích thước thành',
        size: 'kích thước',
        costume: 'trang phục',
        backdrop: 'phông nền',
        previousBackdrop: 'phông nền trước',
        randomBackdrop: 'phông nền ngẫu nhiên',
        percent: '%',
        // Control blocks
        wait: 'chờ',
        repeat: 'lặp lại',
        forever: 'mãi mãi',
        if: 'nếu',
        then: 'thì',
        else: 'không thì',
        waitUntil: 'chờ đến khi',
        repeatUntil: 'lặp lại đến khi',
        stop: 'dừng',
        stopAll: 'tất cả',
        stopThisScript: 'script này',
        stopOtherScripts: 'script khác',
        stopTooltip: 'Dừng script',
        // Event blocks
        whenFlagClicked: 'khi cờ được nhấn',
        whenKeyPressed: 'khi phím được nhấn',
        whenThisSpriteClicked: 'khi sprite này được nhấn',
        whenBackdropSwitchesTo: 'khi phông nền chuyển thành',
        whenGreaterThan: 'khi lớn hơn',
        broadcast: 'phát tín hiệu',
        broadcastAndWait: 'phát tín hiệu và chờ',
        whenIReceive: 'khi tôi nhận được',
        when: 'khi',
        keyPressed: 'phím được nhấn',
        whenLoudnessGreater: 'khi âm lượng >',
        andWait: 'và chờ',
        message: 'tin nhắn1',
        // Sensing blocks
        touching: 'chạm',
        touchingColor: 'chạm màu',
        distanceTo: 'khoảng cách tới',
        ask: 'hỏi',
        askAndWait: 'hỏi và chờ',
        answer: 'câu trả lời',
        keyPressedSensing: 'phím được nhấn?',
        mouseDown: 'chuột được nhấn?',
        mouseX: 'x của chuột',
        mouseY: 'y của chuột',
        key: 'phím',
        // Sound blocks
        playSound: 'phát âm thanh',
        playSoundUntilDone: 'phát âm thanh cho đến hết',
        stopAllSounds: 'dừng tất cả âm thanh',
        changeVolumeBy: 'thay đổi âm lượng',
        setVolumeTo: 'đặt âm lượng thành',
        volume: 'âm lượng',
        untilDone: 'cho đến hết',
        changePitchBy: 'thay đổi cao độ',
        setPitchTo: 'đặt cao độ thành',
        changePanBy: 'thay đổi cân bằng trái/phải',
        setPanTo: 'đặt cân bằng trái/phải thành',
        // Operator blocks
        add: '+',
        subtract: '-',
        multiply: '*',
        divide: '/',
        pickRandom: 'chọn ngẫu nhiên',
        to: 'đến',
        lessThan: '<',
        equals: '=',
        greaterThan: '>',
        and: 'và',
        or: 'hoặc',
        not: 'không',
        join: 'nối',
        letterOf: 'ký tự của',
        lengthOf: 'độ dài của',
        contains: 'chứa',
        mod: 'chia lấy dư',
        round: 'làm tròn',
        random: 'vị trí ngẫu nhiên',
        mousePointer: 'con trỏ chuột',
        edge: 'cạnh',
        anyKey: 'bất kỳ',
        space: 'phím cách',
        of: 'của',
        loudness: 'độ to',
        timer: 'bộ đếm thời gian',
        resetTimer: 'đặt lại bộ đếm thời gian',
        current: 'hiện tại',
        year: 'năm',
        month: 'tháng',
        date: 'ngày',
        dayOfWeek: 'thứ trong tuần',
        hour: 'giờ',
        minute: 'phút',
        second: 'giây',
        // Variables blocks
        set: 'đặt',
        change: 'thay đổi',
        showVar: 'hiển thị',
        hideVar: 'ẩn',
        myVariable: 'biến của tôi',
        myList: 'danh sách của tôi',
        item: 'mục',
        first: 'đầu tiên',
        last: 'cuối cùng',
        all: 'tất cả',
        randomVar: 'ngẫu nhiên',
        any: 'bất kỳ',
        ofList: 'của danh sách',
        toList: 'vào danh sách',
        at: 'tại',
        with: 'với',
        ofVar: 'của',
        list: 'danh sách',
        lengthVar: 'độ dài',
        containsVar: 'chứa',
        by: 'bởi',
        toVar: 'thành',
        addVar: 'thêm',
        deleteVar: 'xóa',
        insert: 'chèn',
        replace: 'thay thế',
        makeVariable: 'Tạo Biến',
        makeList: 'Tạo Danh Sách',
        makeVariableTooltip: 'Tạo biến mới',
        makeListTooltip: 'Tạo danh sách mới',
        nameCannotBeEmpty: 'Tên không thể để trống',
        variableNameExists: 'Đã có biến với tên này',
        setVariableTooltip: 'Đặt biến thành một giá trị',
        changeVariableTooltip: 'Thay đổi biến theo một giá trị',
        showVariableTooltip: 'Hiển thị biến trên sân khấu',
        hideVariableTooltip: 'Ẩn biến khỏi sân khấu',
        variableValueTooltip: 'Lấy giá trị của biến',
        addToListTooltip: 'Thêm mục vào danh sách',
        deleteFromListTooltip: 'Xóa mục khỏi danh sách',
        insertToListTooltip: 'Chèn mục vào danh sách tại vị trí cụ thể',
        replaceInListTooltip: 'Thay thế mục trong danh sách',
        getItemFromListTooltip: 'Lấy mục từ danh sách',
        listLengthTooltip: 'Lấy độ dài của danh sách',
        listContainsTooltip: 'Kiểm tra xem danh sách có chứa mục không',
        showListTooltip: 'Hiển thị danh sách trên sân khấu',
        hideListTooltip: 'Ẩn danh sách khỏi sân khấu',
      },
    },
    // Costumes page
    costumes: {
      noSpriteSelected: 'Chưa chọn nhân vật',
      selectSprite: 'Chọn nhân vật để chỉnh sửa trang phục',
      costumeEditor: 'Chỉnh Sửa Trang Phục',
      current: 'Hiện tại',
      add: 'Thêm',
      transform: 'Biến đổi',
      effects: 'Hiệu ứng',
      display: 'Hiển thị',
      scale: 'Tỉ lệ',
      rotation: 'Xoay',
      flip: 'Lật',
      horizontal: 'Ngang',
      vertical: 'Dọc',
      opacity: 'Độ trong suốt',
      brightness: 'Độ sáng',
      tint: 'Màu sắc',
      layer: 'Lớp (Z-Index)',
      blendMode: 'Chế độ pha trộn',
      normal: 'Bình thường',
      multiply: 'Nhân',
      screen: 'Màn hình',
      overlay: 'Phủ lên',
      softLight: 'Ánh sáng mềm',
      hardLight: 'Ánh sáng cứng',
      colorDodge: 'Tránh màu',
      colorBurn: 'Đốt màu',
      reset: 'Đặt lại',
      fit: 'Vừa khít',
      editCostumeName: 'Sửa Tên Trang Phục',
      deleteCostume: 'Xóa Trang Phục?',
      cancel: 'Hủy',
      delete: 'Xóa',
      enterCostumeName: 'Nhập tên trang phục...',
      close: 'Đóng',
      save: 'Lưu',
      nameCannotBeEmpty: 'Tên không thể để trống',
      costumeNameExists: 'Đã có trang phục với tên này',
      deleteCostumeConfirm: 'Bạn có chắc muốn xóa trang phục này? Hành động này không thể hoàn tác.',
      actionCannotBeUndone: 'Hành động này không thể hoàn tác.',
      noCostumeSelected: 'Chưa chọn trang phục',
      selectCostumeFromLeft: 'Chọn trang phục từ panel bên trái',
      original: 'Gốc',
      pixelArt: 'Pixel Art',
      small: 'Nhỏ',
      medium: 'Vừa',
      large: 'Lớn',
    },
    // Sounds page
    sounds: {
      noSpriteSelected: 'Chưa chọn nhân vật',
      selectSprite: 'Chọn nhân vật để chỉnh sửa âm thanh',
      soundEditor: 'Chỉnh Sửa Âm Thanh',
      currentSound: 'Âm thanh hiện tại',
      addSound: 'Thêm Âm Thanh',
      fromLibrary: 'Từ Thư Viện',
      recordSound: 'Ghi Âm',
      noSoundSelected: 'Chưa chọn âm thanh',
      selectSoundFromLeft: 'Chọn âm thanh từ panel bên trái',
      deleteSound: 'Xóa Âm Thanh?',
      deleteSoundConfirm: 'Bạn có chắc muốn xóa âm thanh này? Hành động này không thể hoàn tác.',
      format: 'Định dạng',
      duration: 'Thời lượng',
      unknown: 'Không rõ',
    },
    // Additional UI elements
    ui: {
      noSpriteSelected: 'Chưa chọn nhân vật',
      addSprite: 'Thêm Nhân Vật',
      noSprite: 'Không Có Nhân Vật',
      submit: 'Gửi',
      enter: 'Nhập',
      search: 'Tìm Kiếm',
      preview: 'Xem Trước',
      expand: 'Mở Rộng',
      shrink: 'Thu Nhỏ',
      previous: 'Trước',
      next: 'Tiếp',
      current: 'Hiện Tại',
      stopAllScripts: 'Dừng tất cả script trong tất cả nhân vật',
      resetSprite: 'Đặt lại nhân vật về vị trí và thuộc tính mặc định',
      currentSpriteLabel: 'Nhân vật hiện tại',
      runningLabel: 'Đang chạy',
      stoppingLabel: 'Đang dừng',
      // position key removed to match type; use sprite.position if needed
      angleLabel: 'Góc',
      // size handled elsewhere
      statusLabel: 'Trạng thái',
      movingLabel: 'Đang di chuyển',
      idleLabel: 'Đứng yên',
      enterVariableName: 'Nhập tên biến',
      newVariableName: 'Tên Biến Mới',
      global: 'toàn cục',
      sprite: 'nhân vật',
      deleteVariable: 'Xóa Biến',
      areYouSureDelete: 'Bạn có chắc muốn xóa biến',
      enterNewName: 'Nhập tên mới cho',
      enterName: 'Nhập tên',
      searchCostumes: 'Tìm kiếm trang phục',
      searchSounds: 'Tìm kiếm',
      searchTutorials: 'Tìm kiếm hướng dẫn',
      searchBackdrops: 'Tìm kiếm',
      deleteBackdrop: 'Xóa phông nền',
      noTutorialsFound: 'Không tìm thấy hướng dẫn nào',
      tryAdjustingSearch: 'Thử điều chỉnh tìm kiếm hoặc bộ lọc danh mục',
      // Library dialogs
      tutorials: 'Hướng Dẫn',
      sounds: 'Âm Thanh',
      sprites: 'Nhân Vật',
      backdrops: 'Phông Nền',
      costumes: 'Trang Phục',
      all: 'Tất Cả',
      basic: 'Cơ Bản',
      intermediate: 'Trung Cấp',
      advanced: 'Nâng Cao',
      prompts: 'Gợi Ý',
      gettingStarted: 'Bắt Đầu',
      noItemsFound: 'Không tìm thấy mục nào',
      tryAdjustingFilters: 'Thử điều chỉnh tìm kiếm hoặc bộ lọc',
      back: 'Quay lại',
      // Record Sound Dialog
      recordSound: 'Ghi Âm',
      microphonePermission: 'Quyền Truy Cập Microphone',
      microphonePermissionDenied: 'Từ Chối Quyền Truy Cập Microphone',
      microphonePermissionDeniedMessage: 'Vui lòng cho phép truy cập microphone để ghi âm.',
      cancel: 'Hủy',
      startRecording: 'Bắt Đầu Ghi Âm',
      stopRecording: 'Dừng Ghi Âm',
      play: 'Phát',
      pause: 'Tạm Dừng',
      save: 'Lưu',
      soundName: 'Tên Âm Thanh:',
      enterSoundName: 'Nhập tên âm thanh...',
      clickStartRecording: "Nhấn 'Bắt Đầu Ghi Âm' để bắt đầu",
      recording: 'Đang ghi âm... Nhấn \'Dừng Ghi Âm\' khi hoàn thành',
      clickStopRecording: 'Nhấn \'Dừng Ghi Âm\' khi hoàn thành',
      playToPreview: 'Phát để xem trước, sau đó lưu bản ghi âm của bạn',
      tryAgain: 'Thử Lại',
      reRecord: 'Ghi Lại',
      // Add Item Dropdown
      addFromLibrary: 'Thêm từ Thư Viện',
      uploadFromFile: 'Tải lên từ Tệp',
      uploadSprite: 'Tải Nhân Vật Lên',
      uploadBackdrop: 'Tải Phông Nền Lên',
      selectImageFile: 'Chọn Tệp Ảnh',
      clickToSelectOrDragImage: 'Nhấn để chọn hoặc kéo và thả một ảnh',
      supportsFormats: 'Hỗ trợ: PNG, JPG, GIF, SVG',
      name: 'Tên',
      uploading: 'Đang tải lên... ',
      // Variable Dialog
      variableName: 'Tên biến:',
      myVariable: 'biến của tôi',
      for: 'Cho:',
      forAllSprites: 'Cho tất cả nhân vật',
      forAllSpritesDescription: 'Biến này có thể được sử dụng bởi tất cả nhân vật trong dự án',
      forThisSpriteOnly: 'Chỉ cho nhân vật này',
      forThisSpriteOnlyDescription: 'Biến này chỉ có thể được sử dụng bởi nhân vật hiện tại',
      // Variable Delete Dialog
      variableNotUsed: 'Biến',
      variableNotUsedDescription: 'không được sử dụng ở đâu và có thể xóa an toàn.',
      variableUsedIn: 'được sử dụng trong',
      places: 'nơi',
      currentSprite: 'Nhân vật hiện tại',
      otherSprites: 'Nhân vật khác',
      usages: 'lần sử dụng',
      across: 'trên',
      globalVariableWarning: '⚠️ Đây là biến toàn cục. Xóa nó sẽ ảnh hưởng đến tất cả nhân vật sử dụng nó.',
      spriteVariableWarning: '⚠️ Đây là biến riêng của nhân vật. Xóa nó chỉ ảnh hưởng đến nhân vật hiện tại.',
      // Variable Dialog Error Messages
      invalidVariableName: 'Tên biến không hợp lệ',
      failedToCreateVariable: 'Không thể tạo biến',
      // Variable Validation Error Messages
      variableAlreadyExistsGlobal: 'đã tồn tại như một biến toàn cục',
      variableAlreadyExistsSprite: 'đã tồn tại trong nhân vật',
      variableAlreadyExistsThisSprite: 'đã tồn tại trong nhân vật này',
      variableNameCannotBeEmpty: 'Tên biến không thể để trống',
      variableNameTooLong: 'Tên biến phải có 50 ký tự hoặc ít hơn',
      variableNameInvalidCharacters: 'Tên biến chứa ký tự không hợp lệ',
      // Variable Block Dropdown
      renameVariable: 'Đổi tên biến',
      cannotDeleteDefaultVariable: 'Không thể xóa biến mặc định "my variable"',
      // Block Default Values
      defaultNumberValue: '0',
      defaultTextValue: 'xin chào',
      defaultTrueValue: 'đúng',
      defaultFalseValue: 'sai',
      defaultHelloValue: 'Xin chào!',
      defaultHmmValue: 'Hmm...',
      defaultMessageValue: 'tin nhắn1',
      defaultHelloValue2: 'xin chào',
      defaultWorldValue: 'thế giới',
      defaultHelloWorldValue: 'xin chào thế giới',
      defaultAskQuestion: 'Tên bạn là gì?',
      // Variable Default Values
      defaultVariableValue: '0',
      // Math Functions
      abs: 'giá trị tuyệt đối',
      sqrt: 'căn bậc hai',
      floor: 'làm tròn xuống',
      ceiling: 'làm tròn lên',
      round: 'làm tròn',
    },
    // Tutorials
    tutorials: {
      gettingStarted: 'Bắt Đầu',
      addBackdrop: 'Thêm Phông Nền',
      addSprite: 'Thêm Nhân Vật',
      useArrowKeys: 'Sử Dụng Phím Mũi Tên',
      changeSize: 'Thay Đổi Kích Thước',
      glideAround: 'Lướt Xung Quanh',
      makeItSpin: 'Làm Cho Nó Xoay',
      recordASound: 'Ghi Âm',
      hideAndShow: 'Ẩn Và Hiện',
      makeItFly: 'Làm Cho Nó Bay',
      makeMusic: 'Tạo Nhạc',
      animateAName: 'Tạo Hoạt Hình Tên',
      animateACharacter: 'Tạo Hoạt Hình Nhân Vật',
      createAStory: 'Tạo Câu Chuyện',
      imagineAWorld: 'Tưởng Tượng Một Thế Giới',
      pongGame: 'Trò Chơi Pong',
      makeAClickerGame: 'Tạo Trò Chơi Click',
      makeAChaseGame: 'Tạo Trò Chơi Đuổi Bắt',
      codeACartoon: 'Lập Trình Hoạt Hình',
      animateAnAdventureGame: 'Tạo Hoạt Hình Trò Chơi Phiêu Lưu',
      noInstructionsAvailable: 'Không có hướng dẫn nào.',
    },
  },
};

// Context interface
interface I18nContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translations;
}

// Create context
const I18nContext = createContext<I18nContextType | undefined>(undefined);

// Provider component
export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    // Get from localStorage or default to 'en'
    const saved = localStorage.getItem('scratch-language');
    return (saved as Language) || 'en';
  });

  // Save language preference
  useEffect(() => {
    localStorage.setItem('scratch-language', language);
  }, [language]);

  const value = {
    language,
    setLanguage,
    t: translations[language],
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

// Hook to use i18n
export const useI18n = () => {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
