import React, { useEffect, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/store';
import { closeTutorialLibrary, openTutorialPopup, closeTutorialPopup, openTutorialLibrary } from '@/store/slices/tutorialSlice';
import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/components/ui/dialog';
import TutorialCard from './TutorialCard';
import TutorialCardPopup from './TutorialCardPopup';
import tutorialsData from '@/lib/tutorials.json';
import tutorialTags from '@/lib/tutorial-tags';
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
  totalSteps: number;
  steps: TutorialStep[];
}

interface Category {
  id: string;
  label: string;
  color: string;
}

interface TutorialLibraryDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onTutorialSelect?: (tutorial: Tutorial) => void;
}

const TutorialLibraryDialog: React.FC<TutorialLibraryDialogProps> = ({
  isOpen,
  onOpenChange,
  onTutorialSelect
}) => {
  const { t, language } = useI18n();
  const dispatch = useDispatch();
  const { isPopupOpen, selectedTutorial, popupPosition } = useSelector((state: RootState) => state.tutorial);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [categories, setCategories] = useState<Category[]>([]);
  const [visibleList, setVisibleList] = useState<Tutorial[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const difficulty = [{
    value: 'getting-started',
    label: t.ui.gettingStarted,
  }, {
    value: 'basic',
    label: t.ui.basic,
  }, {
    value: 'intermediate',
    label: t.ui.intermediate,
  }, {
    value: 'prompts',
    label: t.ui.prompts,
  }];

  // Initialize categories from tutorial-tags.ts
  useEffect(() => {
    const allCategory = { id: 'all', label: t.ui.all, color: 'bg-gray-500' };
    // Add tutorial tags as categories
    const tagCategories = tutorialTags.map((tag, index) => ({
      id: tag.tag,
      label: language === 'vi' ? tag.intlLabel.defaultMessageVi : tag.intlLabel.defaultMessage,
      color: `bg-${['red', 'yellow', 'indigo', 'teal', 'pink'][index % 5]}-500`
    }));

    setCategories([allCategory, ...tagCategories]);
  }, [t]);

  const filteredTutorials = (tutorialsData as Tutorial[]).filter((tutorial) => {
    const displayTitle = language === 'vi' && tutorial.titleVi ? tutorial.titleVi : tutorial.title;
    const displayDescription = language === 'vi' && tutorial.descriptionVi ? tutorial.descriptionVi : tutorial.description;

    const matchesSearch = displayTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      displayDescription.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = activeCategory === 'all'
      ? true
      : tutorial.tags.includes(activeCategory);

    return matchesSearch && matchesCategory;
  });

  const handleCategoryClick = (categoryId: string): void => {
    setActiveCategory(categoryId);
  };

  const handleTutorialClick = (tutorial: Tutorial): void => {
    // Capture the current filtered list order so navigation is consistent
    setVisibleList(filteredTutorials);
    const idx = filteredTutorials.findIndex(t => t.id === tutorial.id);
    setSelectedIndex(idx);

    // Open tutorial popup using global state
    dispatch(openTutorialPopup({ tutorial }));
    dispatch(closeTutorialLibrary()); // Close the library dialog

    // Call onTutorialSelect if provided
    if (onTutorialSelect) {
      onTutorialSelect(tutorial);
    }
  };

  const handleNext = (): void => {
    if (selectedIndex < 0) return;
    const nextIndex = Math.min(selectedIndex + 1, visibleList.length - 1);
    if (nextIndex !== selectedIndex) {
      setSelectedIndex(nextIndex);
      dispatch(openTutorialPopup({ tutorial: visibleList[nextIndex] }));
    }
  };

  const handlePrev = (): void => {
    if (selectedIndex < 0) return;
    const prevIndex = Math.max(selectedIndex - 1, 0);
    if (prevIndex !== selectedIndex) {
      setSelectedIndex(prevIndex);
      dispatch(openTutorialPopup({ tutorial: visibleList[prevIndex] }));
    }
  };

  const handleCloseTutorialPopup = (): void => {
    dispatch(closeTutorialPopup());
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchQuery(e.target.value);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent
          className="!max-w-[90vw] !max-h-[90vh] w-full h-full p-0 flex flex-col gap-0"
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
            <DialogTitle className="text-lg font-semibold text-white">{t.ui.tutorials}</DialogTitle>
            <div className="w-20" /> {/* Spacer for centering */}
          </div>

          {/* Search and Categories */}
          <div className="px-6 py-3 bg-[#E3F2FD] border-b border-b-gray-200 flex justify-start items-center">
            {/* Search Bar */}
            <div className="relative max-w-xs pr-3 mr-3 border-r-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input
                type="text"
                placeholder={t.ui.searchTutorials}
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

          {/* Tutorials Grid */}
          <div className="flex-1 p-6 overflow-y-auto bg-[#E3F2FD]">
            <div className="space-y-8">
              {/* Group tutorials by difficulty sections */}
              {difficulty.map((diff) => {
                const sectionTutorials = filteredTutorials.filter(t => t.difficulty === diff.value);
                if (sectionTutorials.length === 0) return null;
                return (
                  <div key={diff.value} className="space-y-4">
                    <h2 className="text-xl font-semibold text-gray-800">{diff.label}</h2>
                    <div className="flex flex-wrap gap-4">
                      {sectionTutorials.map((tutorial) => (
                        <TutorialCard
                          key={tutorial.id}
                          tutorial={tutorial}
                          onClick={handleTutorialClick}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Empty state */}
            {filteredTutorials.length === 0 && (
              <div className="flex flex-col items-center justify-center h-32 text-[#6C757D]">
                <p className="text-lg font-medium">{t.ui.noTutorialsFound}</p>
                <p className="text-sm">{t.ui.tryAdjustingSearch}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Tutorial Card Popup */}
      {selectedTutorial && (
        <TutorialCardPopup
          tutorial={selectedTutorial}
          isOpen={isPopupOpen}
          onClose={handleCloseTutorialPopup}
          onNext={handleNext}
          onPrev={handlePrev}
          hasNext={selectedIndex >= 0 && selectedIndex < visibleList.length - 1}
          hasPrev={selectedIndex > 0}
          currentStep={selectedIndex + 1}
          onTutorialLibraryClick={() => {
            dispatch(closeTutorialPopup());
            dispatch(openTutorialLibrary());
          }}
          initialPosition={popupPosition}
        />
      )}
    </>
  );
};

export default React.memo(TutorialLibraryDialog);