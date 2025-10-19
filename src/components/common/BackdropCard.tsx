import type { BackdropOfStage } from '@/types';
import React, { useState, useRef } from 'react';
import { CarouselItem } from '../ui/carousel';
import { useAppDispatch, useSelectedBackdrop, useBackdropOfStage } from '@/hooks/redux';
import { setSelectedBackdrop, removeBackdropFromStage } from '@/store/slices/backdropSlice';
import { Dialog, DialogTrigger, DialogContent, DialogClose } from '@/components/ui/dialog';
import { stopManager } from '@/utils/stopManager';
import { Trash2, UndoDot } from 'lucide-react';
import { useI18n } from '@/contexts/i18nContext';

interface BackdropCardProps {
    backdrop: BackdropOfStage;
    onRemove?: (backdropId: string) => void;
}

const BackdropCard: React.FC<BackdropCardProps> = ({ backdrop, onRemove }) => {
    const { t } = useI18n();
    const dispatch = useAppDispatch();
    const selectedBackdrop = useSelectedBackdrop();
    const backdrops = useBackdropOfStage();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [dialogPos, setDialogPos] = useState({ top: 0, left: 0 });
    const backdropCardRef = useRef<HTMLDivElement>(null); // Ref cho div, không phải CarouselItem

    // Check if this backdrop is selected
    const isSelected = selectedBackdrop && selectedBackdrop.idForStage === backdrop.idForStage;


    const handleClickBackdrop = () => {
        stopManager.reset();
        dispatch(setSelectedBackdrop(backdrop));
    };

    const openDialog = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent card selection when opening dialog
        if (backdropCardRef.current) {
            const rect = backdropCardRef.current.getBoundingClientRect();
            setDialogPos({
                top: rect.top,
                left: rect.left,
            });
        }
        setIsDialogOpen(true);
    };

    const handleDeleteConfirm = () => {
        const isCurrentlySelected = selectedBackdrop?.idForStage === backdrop.idForStage;

        // If deleting the selected backdrop and there are other backdrops, select another one
        if (isCurrentlySelected && backdrops.length > 1) {
            const currentBackdropIndex = backdrops.findIndex(b => b.idForStage === backdrop.idForStage);
            let nextSelectedBackdrop: BackdropOfStage | null = null;

            if (currentBackdropIndex > 0) {
                nextSelectedBackdrop = backdrops[currentBackdropIndex - 1];
            } else if (currentBackdropIndex < backdrops.length - 1) {
                nextSelectedBackdrop = backdrops[currentBackdropIndex + 1];
            }

            if (nextSelectedBackdrop) {
                dispatch(setSelectedBackdrop(nextSelectedBackdrop));
            }
        }

        // Remove the backdrop
        setTimeout(() => {
            if (onRemove) {
                onRemove(backdrop.idForStage);
            } else {
                dispatch(removeBackdropFromStage(backdrop));
            }
        }, 10);

        setIsDialogOpen(false);
    };

    return (
        <CarouselItem className="basis-1/3">
            <div className="relative" ref={backdropCardRef}>
                <div
                    onClick={handleClickBackdrop}
                    className={`
                        w-full h-16 rounded border flex items-center justify-center cursor-pointer transition-all duration-200 ease-in-out
                        ${isSelected
                            ? 'bg-blue-100 border-[#4C97FF] border-2 shadow-lg'
                            : 'bg-blue-100 border-gray-300 hover:bg-blue-200'
                        }
                    `}
                >
                    <img
                        className="rounded w-full h-full object-cover"
                        src={backdrop.image}
                        alt={backdrop.name}
                    />
                </div>

                {/* Delete Dialog */}
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    {/* Show delete button only if more than 1 backdrop */}
                    {isSelected && backdrops.length > 1 && <DialogTrigger asChild>
                        <button
                            onClick={openDialog}
                            className="absolute -top-2 -right-2 bg-[#4C97FF] text-white border border-white rounded-full p-1 shadow hover:bg-blue-400 cursor-pointer z-10"
                            aria-label={t.ui.deleteBackdrop}
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </DialogTrigger>}
                    <DialogContent
                        showCloseButton={false}
                        className="!absolute !p-0 !border-none !bg-transparent !shadow-none z-50"
                        style={{
                            top: `${dialogPos.top}px`,
                            left: `${dialogPos.left}px`,
                        }}
                    >
                        <div className="relative bg-violet-600 rounded-xl text-white p-4 w-[240px] shadow-lg">
                            <div
                                className="absolute right-[-10px] w-0 h-0 border-l-[10px] border-l-violet-600 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent"
                                style={{ top: `50%`, transform: 'translateY(-50%)' }}
                            />

                            <div className="text-base font-semibold text-center px-2">
                                Are you sure you want to delete this backdrop?
                            </div>

                            <div className="flex justify-center gap-4 mt-4 px-2 pb-1">
                                <button
                                    onClick={handleDeleteConfirm}
                                    className="flex items-center gap-2 px-4 py-2 bg-white text-violet-600 font-semibold rounded-full hover:bg-gray-100 transition"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    yes
                                </button>
                                <DialogClose asChild>
                                    <button className="flex items-center gap-2 px-4 py-2 bg-white text-violet-600 font-semibold rounded-full hover:bg-gray-100 transition">
                                        <UndoDot className="w-4 h-4" /> no
                                    </button>
                                </DialogClose>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </CarouselItem>
    );
};

export default BackdropCard;