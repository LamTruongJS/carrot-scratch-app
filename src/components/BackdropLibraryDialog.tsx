import React, { useEffect, useRef, useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { ArrowLeft, Search } from 'lucide-react';
import { useAllBackdrops, useAppDispatch } from "@/hooks/redux";
import tags from '@/lib/backdrop-tags'
import type { Backdrop } from "@/types";
import { addBackdropToStage, setSelectedBackdrop } from "@/store/slices/backdropSlice";
import { nanoid } from "nanoid";
import { stopManager } from '@/utils/stopManager';
import { useI18n } from '@/contexts/i18nContext';

interface Category {
    id: string;
    label: string;
    active?: boolean;
}

interface BackdropLibraryDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

const BackdropLibraryDialog: React.FC<BackdropLibraryDialogProps> = ({ isOpen, onOpenChange }) => {
    const { t, language } = useI18n();
    const [categories, setCategories] = useState<Category[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const intervalRefs = useRef<{ [key: string]: NodeJS.Timeout }>({});

    const dispatch = useAppDispatch();
    const backdrops = useAllBackdrops();
    useEffect(() => {
        const newTags = [
            { id: 'all', label: t.ui.all, intlLabel: null },
            ...tags.map((tag) => ({
                id: tag.tag.toLowerCase(),
                label: language === 'vi' ? tag.intlLabel.defaultMessageVi : tag.intlLabel.defaultMessage,
                intlLabel: tag.intlLabel,
            })),
        ];
        setCategories([...newTags]);
    }, [t]);

    useEffect(() => {
        return () => {
            Object.values(intervalRefs.current).forEach((interval) => {
                clearInterval(interval);
            });
        };
    }, []);

    const filteredBackdrops: Backdrop[] = backdrops.filter((sprite) => {
        const matchesSearch = sprite.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === 'all' || sprite.category.includes(activeCategory);
        return matchesSearch && matchesCategory;
    });

    const handleCategoryClick = (categoryId: string): void => {
        setActiveCategory(categoryId);
    };

    const handleSpriteClick = (backdrop: Backdrop): void => {
        stopManager.reset();
        if (backdrop) {
            const tempBackdrop = { ...backdrop, idForStage: nanoid() };
            dispatch(
                addBackdropToStage(tempBackdrop),
            );
            dispatch(setSelectedBackdrop(tempBackdrop));
            if (onOpenChange) {
                onOpenChange(false);
            }
        }
    };

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>): void => {
        const target = e.target as HTMLImageElement;
        const fallback = target.nextSibling as HTMLDivElement;
        target.style.display = 'none';
        if (fallback) {
            fallback.style.display = 'flex';
        }
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        setSearchQuery(e.target.value);
    };





    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent
                className="!max-w-[90vw] !max-h-[90vh] w-full h-full p-0 flex flex-col gap-0 !z-70"
                showCloseButton={false}
            >
                {/* Custom Header with blue background */}
                <div className="flex items-center justify-between p-4 bg-[#4C97FF] text-white rounded-t-lg">
                    <div className="flex items-center gap-3">
                        <DialogClose asChild>
                            <button
                                type="button"
                                className="flex items-center gap-2 text-white hover:text-blue-200 cursor-pointer transition-colors outline-0"
                            >
                                <ArrowLeft size={20} />
                                <span className="font-medium">{t.ui.back}</span>
                            </button>
                        </DialogClose>
                    </div>
                    <DialogTitle className="text-lg font-semibold text-white">{t.ui.backdrops}</DialogTitle>
                    <div className="w-20" /> {/* Spacer for centering */}
                </div>

                {/* Search and Categories */}
                <div className="px-6 py-3 bg-[#E3F2FD] border-b border-b-gray-700 flex justify-start items-center">
                    {/* Search Bar */}
                    <div className="relative max-w-xs pr-3 mr-3 border-r-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                        <input
                            type="text"
                            placeholder={t.ui.searchBackdrops}
                            value={searchQuery}
                            onChange={handleSearchChange}
                            className="w-full pl-10 pr-4 py-2 bg-white border border-[#E9ECEF] rounded-full focus:outline-none focus:ring-2 focus:ring-[#4C97FF] focus:border-[#4C97FF] text-sm"
                        />
                    </div>

                    {/* Category Buttons */}
                    <div className="flex flex-wrap gap-2">
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                type="button"
                                onClick={() => handleCategoryClick(category.id)}
                                className={`px-4 py-2 rounded-full text-sm font-medium cursor-pointer transition-all duration-200 ${activeCategory === category.id
                                    ? 'bg-[#FF6B35] text-white shadow-md'
                                    : 'bg-[#90CAF9] text-white hover:bg-[#7cc1fa]'
                                    }`}
                            >
                                {category.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Sprites Grid */}
                <div className="flex-1 p-6 overflow-y-auto bg-[#E3F2FD]">
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-11 gap-4">
                        {filteredBackdrops.map((backdrop) => (
                            <div
                                key={backdrop.id}
                                onClick={() => handleSpriteClick(backdrop)}
                                className="flex flex-col items-center cursor-pointer transition-all duration-200 group"
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        handleSpriteClick(backdrop);
                                    }
                                }}
                            >
                                {/* Card container - white background with subtle border */}
                                <div className="w-full bg-white border border-[#E9ECEF] rounded-lg p-3 hover:shadow-lg hover:border-[#4C97FF] transition-all duration-200 group-hover:scale-105 relative">
                                    {/* Image container */}
                                    <div className="w-full aspect-square bg-white rounded-lg mb-2 flex items-center justify-center overflow-hidden relative">
                                        {/* Sprite image */}
                                        <img
                                            src={backdrop.image}
                                            alt={backdrop.name}
                                            className="w-full h-full object-contain p-1"
                                            onError={handleImageError}
                                        />
                                        <div
                                            className="hidden w-full h-full bg-[#E9ECEF] items-center justify-center text-[#6C757D] text-sm font-bold"
                                            style={{ display: 'none' }}
                                        >
                                            {backdrop.name.charAt(0)}
                                        </div>
                                    </div>

                                    {/* Sprite name */}
                                    <div className="text-center">
                                        <span className="text-xs text-[#495057] font-medium leading-tight block">
                                            {backdrop.name}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Empty state */}
                    {filteredBackdrops.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-32 text-[#6C757D]">
                            <p className="text-lg font-medium">No backdrops found</p>
                            <p className="text-sm">Try adjusting your search or category filter</p>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default React.memo(BackdropLibraryDialog);