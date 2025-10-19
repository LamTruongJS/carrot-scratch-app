import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Plus, FolderOpen, Save, Globe, BookOpen } from "lucide-react";
import { useI18n, type Language } from "@/contexts/i18nContext";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/store";
import { closeAllTutorials, openTutorialLibrary } from "@/store/slices/tutorialSlice";
import TutorialLibraryDialog from "@/components/TutorialLibraryDialog";

interface HeaderProps {
  onSave?: () => void;
  onLoad?: () => void;
  onNew?: () => void;
}

const Header = ({ onSave, onLoad, onNew }: HeaderProps) => {
  const { language, setLanguage, t } = useI18n();
  const dispatch = useDispatch();
  const { isLibraryOpen } = useSelector((state: RootState) => state.tutorial);

  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage);
  };

  const handleTutorialSelect = (tutorial: any) => {
    console.log('Selected tutorial:', tutorial);
    // TODO: Implement tutorial loading logic
  };

  const handleTutorialClick = () => {
    dispatch(closeAllTutorials());
    dispatch(openTutorialLibrary());
  };


  return (
    <>
      <header className="bg-[#4C97FF] text-white px-2 md:px-4 flex items-center justify-between">
        <div className="flex items-center space-x-2 md:space-x-4 min-w-0">
          <nav className="flex space-x-1 md:space-x-4">
            {/* Settings Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  type="button"
                  variant="ghost"
                  className="px-2 md:px-3 py-1 rounded-none text-white flex items-center gap-1 text-sm md:text-base"
                >
                  <span className="hidden sm:inline">{t.header.settings}</span>
                  <ChevronDown className="w-3 h-3 md:w-4 md:h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48 md:w-60">
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="flex items-center gap-2 text-sm md:text-base">
                    <Globe className="w-3 h-3 md:w-4 md:h-4" />
                    {t.header.language}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem
                        onClick={() => handleLanguageChange('en')}
                        className={language === 'en' ? 'bg-blue-50 text-blue-600' : ''}
                      >
                        🇺🇸 English
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleLanguageChange('vi')}
                        className={language === 'vi' ? 'bg-blue-50 text-blue-600' : ''}
                      >
                        🇻🇳 Tiếng Việt
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* File Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  type="button"
                  variant="ghost"
                  className="px-2 md:px-3 py-1 rounded-none text-white flex items-center gap-1 text-sm md:text-base"
                >
                  <span className="hidden sm:inline">{t.header.file}</span>
                  <ChevronDown className="w-3 h-3 md:w-4 md:h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48 md:w-60">
                <DropdownMenuItem
                  onClick={onNew}
                  className="flex items-center gap-2 text-sm md:text-base"
                >
                  <Plus className="w-3 h-3 md:w-4 md:h-4" />
                  {t.header.new}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onLoad}
                  className="flex items-center gap-2 text-sm md:text-base"
                >
                  <FolderOpen className="w-3 h-3 md:w-4 md:h-4" />
                  <span className="hidden sm:inline">
                    {t.header.loadFromComputer}
                  </span>
                  <span className="sm:hidden">{t.header.load}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={onSave}
                  className="flex items-center gap-2 text-sm md:text-base"
                >
                  <Save className="w-3 h-3 md:w-4 md:h-4" />
                  <span className="hidden sm:inline">{t.header.saveToComputer}</span>
                  <span className="sm:hidden">{t.header.save}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost"
              onClick={handleTutorialClick}
              className="px-2 md:px-3 py-1 rounded-none text-white flex items-center gap-1 text-sm md:text-base"
            >
              <BookOpen className="w-3 h-3 md:w-4 md:h-4" />
              <span className="hidden sm:inline">{t.header.tutorials}</span>
            </Button>
          </nav>
        </div>
        <div className="text-lg md:text-xl font-bold truncate uppercase">Lập trình trực quan</div>
        {/* version display */}
        <div className="text-xs text-white italic">Version {import.meta.env.VITE_APP_VERSION || '0.0.0'}</div>
      </header>

      {/* Tutorial Library Dialog */}
      <TutorialLibraryDialog
        isOpen={isLibraryOpen}
        onOpenChange={(open) => dispatch(open ? openTutorialLibrary() : closeAllTutorials())}
        onTutorialSelect={handleTutorialSelect}
      />
    </>
  );
};

export default Header;
