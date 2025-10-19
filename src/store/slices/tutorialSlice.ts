import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface TutorialStep {
    title: string;
    content: string;
    image: string;
    instruction: string;
}

interface Tutorial {
    id: string;
    title: string;
    category: string;
    difficulty: string;
    description: string;
    image: string;
    estimatedTime: number;
    tags: string[];
    totalSteps: number;
    steps: TutorialStep[];
}

interface TutorialState {
    isLibraryOpen: boolean;
    isPopupOpen: boolean;
    selectedTutorial: Tutorial | null;
    popupPosition: { x: number; y: number };
}

const initialState: TutorialState = {
    isLibraryOpen: false,
    isPopupOpen: false,
    selectedTutorial: null,
    popupPosition: { x: 350, y: Math.max(20, window.innerHeight - 350) }
};

const tutorialSlice = createSlice({
    name: 'tutorial',
    initialState,
    reducers: {
        openTutorialLibrary: (state) => {
            state.isLibraryOpen = true;
        },
        closeTutorialLibrary: (state) => {
            state.isLibraryOpen = false;
        },
        openTutorialPopup: (state, action: PayloadAction<{ tutorial: Tutorial; position?: { x: number; y: number } }>) => {
            state.isPopupOpen = true;
            state.selectedTutorial = action.payload.tutorial;
            if (action.payload.position) {
                state.popupPosition = action.payload.position;
            }
        },
        closeTutorialPopup: (state) => {
            state.isPopupOpen = false;
            state.selectedTutorial = null;
        },
        closeAllTutorials: (state) => {
            state.isLibraryOpen = false;
            state.isPopupOpen = false;
            state.selectedTutorial = null;
        },
        updatePopupPosition: (state, action: PayloadAction<{ x: number; y: number }>) => {
            state.popupPosition = action.payload;
        }
    }
});

export const {
    openTutorialLibrary,
    closeTutorialLibrary,
    openTutorialPopup,
    closeTutorialPopup,
    closeAllTutorials,
    updatePopupPosition
} = tutorialSlice.actions;

export default tutorialSlice.reducer;
