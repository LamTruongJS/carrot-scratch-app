# Tutorial Card Popup Implementation

## Overview
This implementation adds a draggable tutorial popup that appears when users click on tutorial cards in the Tutorial Library Dialog. The popup behaves exactly like Scratch's tutorial system with drag and drop functionality.

## Features Implemented

### 1. TutorialCardPopup Component
- **Location**: `src/components/TutorialCardPopup.tsx`
- **Features**:
  - Draggable popup with mouse events (mousedown, mousemove, mouseup)
  - Boundary constraints to prevent dragging outside viewport
  - Scratch-like styling with rounded corners and shadow
  - Draggable header bar with visual indicators
  - Close button (X) to dismiss popup
  - Displays tutorial title, description, image, and metadata

### 2. Updated TutorialLibraryDialog
- **Location**: `src/components/TutorialLibraryDialog.tsx`
- **Changes**:
  - Added state management for selected tutorial and popup visibility
  - Modified `handleTutorialClick` to show popup instead of calling callback
  - Added `handleCloseTutorialPopup` to manage popup closure
  - Integrated TutorialCardPopup component

### 3. Drag and Drop Logic
- **Mouse Events**: Implemented using `mousedown`, `mousemove`, and `mouseup`
- **Boundary Constraints**: Popup cannot be dragged outside screen boundaries
- **Visual Feedback**: Cursor changes to `grab`/`grabbing` during drag operations
- **Smooth Movement**: Real-time position updates during drag

### 4. Scratch-like Styling
- **Header Bar**: Blue background (`#4C97FF`) with white text
- **Visual Indicators**: Small white dot and "Tutorial" label
- **Rounded Corners**: `rounded-lg` for modern appearance
- **Shadow**: `shadow-lg` for depth
- **Responsive**: Adapts to different screen sizes

## Usage

### Basic Usage
```tsx
import { TutorialLibraryDialog } from '@/components';

function App() {
  const [isTutorialDialogOpen, setIsTutorialDialogOpen] = useState(false);

  return (
    <TutorialLibraryDialog
      isOpen={isTutorialDialogOpen}
      onOpenChange={setIsTutorialDialogOpen}
    />
  );
}
```

### How It Works
1. User opens Tutorial Library Dialog
2. User clicks on any tutorial card
3. Library dialog closes automatically
4. Tutorial popup appears at center screen
5. User can drag popup around the workspace
6. User can close popup with X button

## Technical Details

### State Management
- `selectedTutorial`: Stores the currently selected tutorial data
- `showTutorialPopup`: Controls popup visibility
- `position`: Tracks popup position for dragging
- `isDragging`: Manages drag state
- `dragOffset`: Calculates mouse offset for smooth dragging

### Event Handling
- **Mouse Down**: Initiates drag operation, calculates offset
- **Mouse Move**: Updates position with boundary constraints
- **Mouse Up**: Ends drag operation
- **Cleanup**: Removes event listeners when component unmounts

### Boundary Constraints
```typescript
const constrainedX = Math.max(0, Math.min(newX, viewportWidth - popupWidth));
const constrainedY = Math.max(0, Math.min(newY, viewportHeight - popupHeight));
```

## File Structure
```
src/components/
├── TutorialCardPopup.tsx      # New draggable popup component
├── TutorialLibraryDialog.tsx  # Updated to handle popup display
├── TutorialCard.tsx          # Existing tutorial card component
└── index.ts                  # Updated exports
```

## Dependencies
- React 18.3.1
- TypeScript 5.8.3
- Tailwind CSS 4.1.11
- Lucide React (for icons)

## Browser Compatibility
- Modern browsers with mouse event support
- Responsive design works on desktop and tablet
- Touch events not implemented (desktop-focused)

## Future Enhancements
- Touch support for mobile devices
- Keyboard navigation (ESC to close, arrow keys to move)
- Multiple popup support
- Popup stacking/z-index management
- Animation transitions for open/close
