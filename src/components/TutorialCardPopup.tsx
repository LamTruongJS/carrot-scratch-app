import React, { useState, useRef, useEffect } from 'react';
import { resolveAssetUrl } from '@/utils/assetUrl';
import { X, ChevronLeft, ChevronRight, Lightbulb, Minimize2, ChevronDown } from 'lucide-react';
import { useI18n } from '@/contexts/i18nContext';

interface TutorialStep {
    title: string;
    titleVi?: string;
    content: string;
    contentVi?: string;
    image: string;
    instruction: string;
}

interface Tutorial {
    id: string;
    title: string;
    titleVi?: string;
    category: string;
    difficulty: string;
    description: string;
    descriptionVi?: string;
    image: string;
    estimatedTime: number;
    tags: string[];
    steps: TutorialStep[];
}

interface TutorialCardPopupProps {
    tutorial: Tutorial;
    isOpen: boolean;
    onClose: () => void;
    initialPosition?: { x: number; y: number };
    onNext?: () => void;
    onPrev?: () => void;
    hasNext?: boolean;
    hasPrev?: boolean;
    currentStep?: number;
    onTutorialLibraryClick?: () => void;
}

const TutorialCardPopup: React.FC<TutorialCardPopupProps> = ({
    tutorial,
    isOpen,
    onClose,
    // onNext,
    // onPrev,
    // hasNext = false,
    // hasPrev = false,
    // currentStep = 1,
    onTutorialLibraryClick,
    initialPosition = { x: 350, y: Math.max(20, window.innerHeight - 350) }
}) => {
    const { t, language } = useI18n();
    const [position, setPosition] = useState(initialPosition);
    const [isDragging, setIsDragging] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [internalStep, setInternalStep] = useState(0);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const headerRef = useRef<HTMLDivElement>(null);
    const [collapsedHeight, setCollapsedHeight] = useState(60);

    // Add current position state that updates in real-time during drag
    const [currentPosition, setCurrentPosition] = useState(initialPosition);

    const popupRef = useRef<HTMLDivElement>(null);
    // rAF throttling for window drag (popup move)
    const dragRafRef = useRef<number | null>(null);
    const pendingDragPosRef = useRef<{ x: number; y: number } | null>(null);

    // Horizontal swipe state for tutorial steps (prev/current/next)
    const trackRef = useRef<HTMLDivElement>(null);
    const [isSwiping, setIsSwiping] = useState(false);
    const swipeStartXRef = useRef(0);
    const swipeDeltaXRef = useRef(0);
    const baseOffsetRef = useRef(0);
    const rafRef = useRef<number | null>(null);
    const CARD_WIDTH = 500;

    const actualTotalSteps = tutorial.steps?.length || 1;
    const currentTutorialStep = tutorial.steps?.[internalStep];

    useEffect(() => {
        if (isOpen) {
            setPosition(initialPosition);
            setCurrentPosition(initialPosition);
            setInternalStep(0);
            setIsCollapsed(false);
        }
    }, [isOpen, initialPosition]);

    useEffect(() => {
        if (headerRef.current) {
            setCollapsedHeight(headerRef.current.offsetHeight);
        }
    }, [isCollapsed]);

    useEffect(() => {
        baseOffsetRef.current = 0;
        updateTrackTransform(0, true);
    }, [internalStep, isCollapsed]);

    const handleMouseDown = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        const isDragHandle = target.closest('.drag-handle');
        const isMainContainer = e.target === e.currentTarget;

        if (isDragHandle || isMainContainer) {
            if (target.closest('button') || target.closest('input') || target.closest('select')) {
                return;
            }

            setIsDragging(true);
            const rect = popupRef.current?.getBoundingClientRect();
            if (rect) {
                setDragOffset({
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top
                });
            }
            e.preventDefault();
        }
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!isDragging) return;
        const newX = e.clientX - dragOffset.x;
        const newY = e.clientY - dragOffset.y;

        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const popupWidth = 500;
        const popupHeight = isCollapsed ? collapsedHeight : 345;

        const constrainedX = Math.max(0, Math.min(newX, viewportWidth - popupWidth));
        const constrainedY = Math.max(0, Math.min(newY, viewportHeight - popupHeight));

        pendingDragPosRef.current = { x: constrainedX, y: constrainedY };
        if (dragRafRef.current == null) {
            dragRafRef.current = requestAnimationFrame(() => {
                dragRafRef.current = null;
                if (pendingDragPosRef.current) {
                    setCurrentPosition(pendingDragPosRef.current);
                }
            });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        if (dragRafRef.current) {
            cancelAnimationFrame(dragRafRef.current);
            dragRafRef.current = null;
        }
        const finalPos = pendingDragPosRef.current || currentPosition;
        setPosition(finalPos);
        pendingDragPosRef.current = null;
    };

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
                if (dragRafRef.current) {
                    cancelAnimationFrame(dragRafRef.current);
                    dragRafRef.current = null;
                }
            };
        }
    }, [isDragging, dragOffset, isCollapsed]);

    const updateTrackTransform = (deltaX: number, withTransition: boolean) => {
        const track = trackRef.current;
        if (!track) return;
        const hasPrevCard = internalStep > 0;
        const hasNextCard = internalStep < (actualTotalSteps - 1);
        const minX = hasNextCard ? -CARD_WIDTH : 0;
        const maxX = hasPrevCard ? CARD_WIDTH : 0;
        const clamped = Math.max(minX, Math.min(maxX, baseOffsetRef.current + deltaX));

        if (withTransition) {
            track.style.transition = 'transform 200ms ease-out';
        } else {
            track.style.transition = 'none';
        }
        track.style.transform = `translate3d(${clamped}px, 0, 0)`;
    };

    const onSwipeStart = (clientX: number) => {
        if (isCollapsed) return;
        setIsSwiping(true);
        swipeStartXRef.current = clientX;
        swipeDeltaXRef.current = 0;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        updateTrackTransform(0, false);
    };

    const onSwipeMove = (clientX: number) => {
        if (!isSwiping) return;
        const delta = clientX - swipeStartXRef.current;
        swipeDeltaXRef.current = delta;
        if (rafRef.current) return;
        rafRef.current = requestAnimationFrame(() => {
            updateTrackTransform(swipeDeltaXRef.current, false);
            rafRef.current = null;
        });
    };

    const onSwipeEnd = () => {
        if (!isSwiping) return;
        setIsSwiping(false);
        const delta = swipeDeltaXRef.current;
        const threshold = CARD_WIDTH * 0.25;
        let nextStep = internalStep;
        if (delta <= -threshold && internalStep < (actualTotalSteps - 1)) {
            nextStep = internalStep + 1;
        } else if (delta >= threshold && internalStep > 0) {
            nextStep = internalStep - 1;
        }

        if (nextStep !== internalStep) {
            const direction = nextStep > internalStep ? -CARD_WIDTH : CARD_WIDTH;
            updateTrackTransform(direction, true);
            window.setTimeout(() => {
                setInternalStep(nextStep);
                baseOffsetRef.current = 0;
                updateTrackTransform(0, true);
            }, 200);
        } else {
            updateTrackTransform(0, true);
        }
        swipeDeltaXRef.current = 0;
    };

    const handleStepNext = () => {
        if (internalStep < actualTotalSteps - 1) {
            setInternalStep(prev => prev + 1);
        }
    };

    const handleStepPrev = () => {
        if (internalStep > 0) {
            setInternalStep(prev => prev - 1);
        }
    };

    if (!isOpen) return null;

    const displayPosition = isDragging ? currentPosition : position;

    return (
        <>
            {/* Main Tutorial Window */}
            <div
                ref={popupRef}
                className="flex flex-col fixed z-50 bg-white rounded-lg shadow-2xl w-[500px] max-w-[95vw] overflow-hidden transition-all duration-300 ease-in-out"
                style={{
                    left: `${displayPosition.x}px`,
                    top: `${displayPosition.y}px`,
                    height: isCollapsed ? `${collapsedHeight}px` : '345px',
                    cursor: isDragging ? 'grabbing' : 'grab',
                    transition: isDragging ? 'none' : undefined,
                    willChange: isDragging ? 'left, top' : undefined
                }}
                onMouseDown={handleMouseDown}
            >
                {/* Header */}
                <div ref={headerRef} className="drag-handle bg-[#00C4A7]  flex items-center justify-between cursor-grab active:cursor-grabbing">
                    {/* Left: Tutorials (icon above label) */}
                    <button
                        type="button"
                        onClick={onTutorialLibraryClick}
                        className="flex flex-col items-center py-2 justify-center text-white gap-1 transition-all pointer-events-auto rounded-md px-3 py-1 hover:bg-white/15 active:scale-[0.98] cursor-pointer"
                    >
                        <Lightbulb size={16} className="text-white" />
                        <span className="text-[11px] font-medium leading-none">Tutorials</span>
                    </button>

                    {/* Center: Step dots */}
                    <div className="flex items-center gap-2">
                        {actualTotalSteps > 1 && Array.from({ length: actualTotalSteps }, (_, i) => (
                            <button
                                key={i}
                                onClick={() => setInternalStep(i)}
                                className={`w-2 h-2 rounded-full transition-all duration-200 ${i === internalStep
                                    ? 'bg-white shadow-[0_0_0_2px_rgba(255,255,255,0.55)]'
                                    : 'bg-white/40 hover:bg-white/60'
                                    } hover:scale-110`}
                                aria-label={`Go to step ${i + 1}`}
                            />
                        ))}
                    </div>

                    {/* Right: Shrink and Close (icon above label) */}
                    <div className="flex items-center ">
                        <button
                            type="button"
                            onClick={() => setIsCollapsed(!isCollapsed)}
                            className="flex flex-col items-center py-2 justify-center text-white gap-1 transition-all pointer-events-auto rounded-md px-3 py-1 hover:bg-white/15 active:scale-[0.98] cursor-pointer"
                            aria-label={isCollapsed ? t.ui.expand : t.ui.shrink}
                        >
                            {isCollapsed ? <ChevronDown size={14} className="text-white" /> : <Minimize2 size={14} className="text-white" />}
                            <span className="text-[11px] font-medium leading-none">{isCollapsed ? t.ui.expand : t.ui.shrink}</span>
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex flex-col items-center py-2 justify-center text-white gap-1 transition-all pointer-events-auto rounded-md px-3 py-1 hover:bg-white/15 active:scale-[0.98] cursor-pointer"
                            aria-label={t.common.close}
                        >
                            <X size={14} className="text-white" />
                            <span className="text-[11px] font-medium leading-none">{t.common.close}</span>
                        </button>
                    </div>
                </div>

                {/* Title Bar */}
                {!isCollapsed && (
                    <div className="px-4 py-2 text-center">
                        <h2 className="text-gray-700 font-medium text-sm">
                            {currentTutorialStep?.title ?
                                (language === 'vi' && currentTutorialStep.titleVi ? currentTutorialStep.titleVi : currentTutorialStep.title) :
                                (language === 'vi' && tutorial.titleVi ? tutorial.titleVi : tutorial.title)
                            }
                        </h2>
                    </div>
                )}

                {/* Main Content */}
                {!isCollapsed && (
                    <div
                        className="relative overflow-hidden bg-white select-none"
                        style={{ height: '100%', width: '100%' }}
                        onMouseDown={(e) => {
                            const target = e.target as HTMLElement;
                            if (target.closest('button') || target.closest('a') || target.closest('input') || target.closest('select') || target.closest('textarea')) return;
                            onSwipeStart(e.clientX);
                        }}
                        onMouseMove={(e) => onSwipeMove(e.clientX)}
                        onMouseUp={() => onSwipeEnd()}
                        onMouseLeave={() => onSwipeEnd()}
                        onTouchStart={(e) => onSwipeStart(e.touches[0].clientX)}
                        onTouchMove={(e) => onSwipeMove(e.touches[0].clientX)}
                        onTouchEnd={() => onSwipeEnd()}
                    >
                        <div
                            ref={trackRef}
                            className="absolute inset-y-0 flex items-stretch"
                            style={{ width: `${CARD_WIDTH * 3}px`, transform: 'translate3d(0px, 0, 0)', left: `-${CARD_WIDTH}px` }}
                        >
                            {/* Previous Card */}
                            <div className="shrink-0" style={{ width: `${CARD_WIDTH}px` }}>
                                {/* {internalStep > 0 ? (
                                    <StepCard
                                        step={tutorial.steps?.[internalStep - 1]}
                                        label={t.ui.previous}
                                    />
                                ) : <div className="w-full h-full" />} */}
                            </div>

                            {/* Current Card */}
                            <div className="shrink-0" style={{ width: `${CARD_WIDTH}px` }}>
                                <StepCard
                                    step={tutorial.steps?.[internalStep]}
                                    label={t.ui.current}
                                />
                            </div>

                            {/* Next Card */}
                            <div className="shrink-0" style={{ width: `${CARD_WIDTH}px` }}>
                                {/* {internalStep < (actualTotalSteps - 1) ? (
                                    <StepCard
                                        step={tutorial.steps?.[internalStep + 1]}
                                        label={t.ui.next}
                                    />
                                ) : <div className="w-full h-full" />} */}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Secondary Popups - Use displayPosition for real-time updates */}
            {!isCollapsed && (internalStep > 0) && (
                <div
                    className="fixed z-40 bg-white rounded-lg shadow-xl w-[480px] h-[305px] overflow-hidden pointer-events-none"
                    style={{
                        left: `${displayPosition.x - 20}px`,
                        top: `${displayPosition.y + 20}px`,
                        opacity: 0.85
                    }}
                >
                    <div className="bg-[#00C4A7] px-4 py-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Lightbulb size={14} className="text-white" />
                            <span className="text-white font-medium text-xs">Tutorials</span>
                        </div>
                    </div>
                    <div className="bg-gray-100 px-4 py-1.5 text-center">
                        <h3 className="text-gray-700 font-medium text-xs">Previous Step</h3>
                    </div>
                    <div className="bg-white h-48 flex items-center justify-center">
                        <div className="text-2xl text-gray-300">📚</div>
                    </div>
                </div>
            )}

            {!isCollapsed && (internalStep < actualTotalSteps - 1) && (
                <div
                    className="fixed z-40 bg-white rounded-lg shadow-xl w-[480px] h-[305px] overflow-hidden pointer-events-none"
                    style={{
                        left: `${displayPosition.x + 40}px`,
                        top: `${displayPosition.y + 20}px`,
                        opacity: 0.85
                    }}
                >
                    <div className="bg-[#00C4A7] px-4 py-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Lightbulb size={14} className="text-white" />
                            <span className="text-white font-medium text-xs">Tutorials</span>
                        </div>
                    </div>
                    <div className="bg-gray-100 px-4 py-1.5 text-center">
                        <h3 className="text-gray-700 font-medium text-xs">Next Step</h3>
                    </div>
                    <div className="bg-white h-48 flex items-center justify-center">
                        <div className="text-2xl text-gray-300">🎯</div>
                    </div>
                </div>
            )}

            {/* External Navigation Buttons - Use displayPosition */}
            {!isCollapsed && internalStep > 0 && (
                <div
                    className="fixed z-60"
                    style={{
                        left: `${displayPosition.x - 35}px`,
                        top: `${displayPosition.y + 140}px`
                    }}
                >
                    <button
                        onClick={handleStepPrev}
                        className="w-12 h-12 bg-[#00C4A7] hover:bg-[#00b399] text-white rounded-full shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 hover:shadow-2xl border-4 border-white cursor-pointer"
                        aria-label={t.ui.previous}
                        style={{
                            animation: 'pulse 2s infinite'
                        }}
                    >
                        <ChevronLeft size={20} />
                    </button>
                </div>
            )}

            {!isCollapsed && internalStep < actualTotalSteps - 1 && (
                <div
                    className="fixed z-60"
                    style={{
                        left: `${displayPosition.x + 500 - 12}px`,
                        top: `${displayPosition.y + 140}px`
                    }}
                >
                    <button
                        onClick={handleStepNext}
                        className="w-12 h-12 bg-[#00C4A7] hover:bg-[#00b399] text-white rounded-full shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 hover:shadow-2xl border-4 border-white cursor-pointer"
                        aria-label={t.ui.next}
                        style={{
                            animation: 'pulse 2s infinite'
                        }}
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            )}

            <style>{`
                @keyframes pulse {
                    0%, 100% {
                        transform: scale(1);
                        opacity: 1;
                    }
                    50% {
                        transform: scale(1.05);
                        opacity: 0.9;
                    }
                }
            `}</style>
        </>
    );
};

export default TutorialCardPopup;

// Internal presentation for a step card in the swipe track
const StepCard: React.FC<{ step?: TutorialStep; label: string; }> = ({ step, label }) => {
    const { t, language } = useI18n();
    // Suppress unused variable warning - these are used in commented code
    void t;
    void language;
    const [src, setSrc] = React.useState<string | null>(null);
    React.useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                if (step?.image) {
                    const fname = step.image.split('/').pop() as string;
                    const url = await resolveAssetUrl('images', fname);
                    if (mounted) setSrc(url);
                } else {
                    setSrc(null);
                }
            } catch {
                setSrc(null);
            }
        })();
        return () => { mounted = false; };
    }, [step?.image]);
    return (
        <div className="w-full h-full flex">
            <div className="w-full h-full flex items-center justify-center bg-white p-2 pt-0">
                {src ? (
                    <img
                        src={src}
                        alt={(step && step.title) ? step.title : label}
                        className="w-full h-full object-cover border border-gray-300 rounded"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300 border border-gray-300 rounded">🧩</div>
                )}
            </div>
            {/* <div className="w-1/2 h-full flex flex-col gap-3 p-4 border-l border-gray-200 bg-white overflow-auto">
                <div className="text-xs uppercase tracking-wide text-gray-400">{label}</div>
                <div className="text-sm font-medium text-gray-800">{language === 'vi' && step?.titleVi ? step.titleVi : (step?.title || '—')}</div>
                <div className="text-xs text-gray-600 leading-relaxed">
                    {step?.instruction || (language === 'vi' && step?.contentVi ? step.contentVi : step?.content) || t.tutorials.noInstructionsAvailable}
                </div>
            </div> */}
        </div>
    );
};