import React, { useState, useRef, useEffect } from 'react';
import { Plus, Library, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/contexts/i18nContext';

interface AddItemDropdownProps {
    onLibraryClick: () => void;
    onUploadClick: () => void;
    type: 'backdrop' | 'sprite';
}

const AddItemDropdown: React.FC<AddItemDropdownProps> = ({
    onLibraryClick,
    onUploadClick
}) => {
    const { t } = useI18n();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLibraryClick = () => {
        onLibraryClick();
        setIsOpen(false);
    };

    const handleUploadClick = () => {
        onUploadClick();
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <Button
                size="sm"
                variant="ghost"
                className="w-7 h-7 md:w-8 md:h-8 rounded-full border flex items-center justify-center hover:bg-gray-50"
                onClick={() => setIsOpen(!isOpen)}
            >
                <Plus className="w-3 h-3" />
            </Button>

            {isOpen && (
                <div className="absolute right-0 top-9 z-50 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1">
                    <button
                        onClick={handleLibraryClick}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                    >
                        <Library className="w-4 h-4" />
                        {t.ui.addFromLibrary}
                    </button>
                    <button
                        onClick={handleUploadClick}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                    >
                        <Upload className="w-4 h-4" />
                        {t.ui.uploadFromFile}
                    </button>
                </div>
            )}
        </div>
    );
};

export default AddItemDropdown;
