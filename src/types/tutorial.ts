export interface TutorialStep {
    title: string;
    content: string;
    image: string;
    instruction: string;
}

export interface Tutorial {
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

export interface Category {
    id: string;
    label: string;
    color: string;
}

export interface TutorialLibraryDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onTutorialSelect?: (tutorial: Tutorial) => void;
}

export interface TutorialCardProps {
    tutorial: Tutorial;
    onClick: (tutorial: Tutorial) => void;
}

export interface TutorialCardPopupProps {
    tutorial: Tutorial;
    isOpen: boolean;
    onClose: () => void;
    initialPosition?: { x: number; y: number };
    onNext?: () => void;
    onPrev?: () => void;
    hasNext?: boolean;
    hasPrev?: boolean;
    currentStep?: number;
    totalSteps?: number;
}