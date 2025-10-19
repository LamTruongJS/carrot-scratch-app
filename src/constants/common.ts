export const normalizeKey = (key: string): string => {
  switch (key.toLowerCase()) {
    case 'space':
      return ' ';
    case 'left arrow':
    case 'arrowleft':
      return 'arrowleft';
    case 'right arrow':
    case 'arrowright':
      return 'arrowright';
    case 'up arrow':
    case 'arrowup':
      return 'arrowup';
    case 'down arrow':
    case 'arrowdown':
      return 'arrowdown';
    default:
      return key.toLowerCase();
  }
};
