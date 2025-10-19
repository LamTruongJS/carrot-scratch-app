import React, { useEffect, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { useAppDispatch, useSelectedSprite } from '@/hooks/redux';
import { updateSpriteSelected } from '@/store/slices/spriteSlice';
import tags from '@/lib/sprite-tags';
import costumesPrimary from '@/lib/costumes.json';
import costumesBackup from '@/lib/costumes-default.json';
import { checkDataFolderExistsRenderer } from '@/utils/assetUrl';
import { nanoid } from 'nanoid';
import { useI18n } from '@/contexts/i18nContext';
import type { Costume, CostumesTransform } from '@/types';
import { resolveAssetUrl } from '@/utils/assetUrl';
import { generateUniqueName } from '@/utils';
import { stopManager } from '@/utils/stopManager';

// Transform costume data to match our component's expected format
const transformCostumeData = (costumeItem: any,): CostumesTransform => ({
    name: costumeItem.name,
    image: costumeItem.md5ext, // store filename; resolve at render time
    category: costumeItem.tags[0] || 'other', // Use first tag as category
    tags: costumeItem.tags,
    rotationCenterX: costumeItem.rotationCenterX,
    rotationCenterY: costumeItem.rotationCenterY,
    dataFormat: costumeItem.dataFormat,
    assetId: costumeItem.assetId, // Keep original assetId separate
    md5ext: costumeItem.md5ext
});

// Selected at runtime based on external data folder availability
// We keep a stateful list so we can swap source when needed

interface Category {
    id: string;
    label: string;
    intlLabel: {
        defaultMessage: string;
        description: string;
        id: string;
    } | null;
}

interface CostumeLibraryDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

const CostumeLibraryDialog: React.FC<CostumeLibraryDialogProps> = ({ isOpen, onOpenChange }) => {
    const { t, language } = useI18n();
    const [categories, setCategories] = useState<Category[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [costumeUrls, setCostumeUrls] = useState<{ [key: string]: string }>({});
    const [costumes, setCostumes] = useState<CostumesTransform[]>([]);
    const dispatch = useAppDispatch();
    const selectedSprite = useSelectedSprite();

    // Initialize categories from sprite-tags.ts, similar to SpriteLibraryDialog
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

    // Choose primary/backup JSON based on data folder existence, then preload URLs
    useEffect(() => {
        const init = async () => {
            try {
                const exists = await checkDataFolderExistsRenderer({ type: 'images', filename: (costumesPrimary as any[])[0]?.md5ext || 'probe.png' });
                const source = exists ? (costumesPrimary as any[]) : (costumesBackup as any[]);
                const transformed = source.map((item) => transformCostumeData(item));
                setCostumes(transformed);

                const urlMap: { [key: string]: string } = {};
                for (const costume of transformed) {
                    try {
                        const url = await resolveAssetUrl('images', costume.md5ext);
                        urlMap[costume.assetId] = url;
                    } catch (error) {
                        console.error(`Failed to load costume URL for ${costume.name}:`, error);
                    }
                }
                setCostumeUrls(urlMap);
            } catch {
                const transformed = (costumesBackup as any[]).map((item) => transformCostumeData(item));
                setCostumes(transformed);
                const urlMap: { [key: string]: string } = {};
                for (const costume of transformed) {
                    try {
                        const url = await resolveAssetUrl('images', costume.md5ext);
                        urlMap[costume.assetId] = url;
                    } catch { }
                }
                setCostumeUrls(urlMap);
            }
        };
        init();
    }, []);

    const filteredCostumes = costumes.filter((costume) => {
        const matchesSearch = costume.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === 'all' || costume.tags.includes(activeCategory);
        return matchesSearch && matchesCategory;
    });

    const handleCategoryClick = (categoryId: string): void => {
        setActiveCategory(categoryId);
    };

    const handleCostumeClick = async (costume: CostumesTransform): Promise<void> => {
        stopManager.reset();
        if (selectedSprite && costume) {
            // Add the new costume to the sprite's images array
            const newCostume: Costume = {
                id: nanoid(),
                name: generateUniqueName(costume.name, selectedSprite.costumes.map(item => item.name)),
                url: await resolveAssetUrl('images', costume.image),
                format: costume.dataFormat,
            };
            // Update the sprite with new costume
            dispatch(updateSpriteSelected({
                id: selectedSprite.idForStage,
                update: {
                    currentCostumes: newCostume,
                    costumes: [...selectedSprite.costumes, newCostume],
                }
            }));

            // Close dialog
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
                    <DialogTitle className="text-lg font-semibold text-white">{t.ui.costumes}</DialogTitle>
                    <div className="w-20" /> {/* Spacer for centering */}
                </div>

                {/* Search and Categories */}
                <div className="px-6 py-3 bg-[#E3F2FD] border-b border-b-gray-700 flex justify-start items-center">
                    {/* Search Bar */}
                    <div className="relative max-w-xs pr-3 mr-3 border-r-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                        <input
                            type="text"
                            placeholder={t.ui.searchCostumes}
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

                {/* Costumes Grid */}
                <div className="flex-1 p-6 overflow-y-auto bg-[#E3F2FD]">
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-11 gap-4">
                        {filteredCostumes.map((costume, index) => {
                            // Create unique key to avoid duplicates
                            const uniqueKey = `${costume.assetId}-${costume.name}-${costume.md5ext}-${index}-${nanoid()}`;
                            const imageUrl = costumeUrls[costume.assetId];

                            return (
                                <div
                                    key={uniqueKey}
                                    onClick={() => handleCostumeClick(costume)}
                                    className="flex flex-col items-center cursor-pointer transition-all duration-200 group"
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            handleCostumeClick(costume);
                                        }
                                    }}
                                >
                                    {/* Card container - white background with subtle border */}
                                    <div className="w-full bg-white border border-[#E9ECEF] rounded-lg p-3 hover:shadow-lg hover:border-[#4C97FF] transition-all duration-200 group-hover:scale-105 relative">
                                        {/* Image container */}
                                        <div className="w-full aspect-square bg-white rounded-lg mb-2 flex items-center justify-center overflow-hidden relative">
                                            {/* Costume image */}
                                            {imageUrl ? (
                                                <img
                                                    src={imageUrl}
                                                    alt={costume.name}
                                                    className="w-full h-full object-contain p-1"
                                                    onError={handleImageError}
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-[#E9ECEF] flex items-center justify-center text-[#6C757D] text-sm font-bold">
                                                    Loading...
                                                </div>
                                            )}
                                            <div
                                                className="hidden w-full h-full bg-[#E9ECEF] items-center justify-center text-[#6C757D] text-sm font-bold"
                                                style={{ display: 'none' }}
                                            >
                                                {costume.name.charAt(0)}
                                            </div>
                                        </div>

                                        {/* Costume name */}
                                        <div className="text-center">
                                            <span className="text-xs text-[#495057] font-medium leading-tight block">
                                                {costume.name}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Empty state */}
                    {filteredCostumes.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-32 text-[#6C757D]">
                            <p className="text-lg font-medium">No costumes found</p>
                            <p className="text-sm">Try adjusting your search or category filter</p>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default React.memo(CostumeLibraryDialog);