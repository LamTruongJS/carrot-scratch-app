import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '@/contexts/i18nContext';
import { Edit3, ArrowLeft } from 'lucide-react';
import { validateVariableNameComplete } from '@/utils/variableValidation';

interface VariableRenameDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (newName: string) => void;
    currentName: string;
    isGlobal: boolean;
    currentSpriteId?: string | number;
}

export const VariableRenameDialog: React.FC<VariableRenameDialogProps> = ({
    isOpen,
    onClose,
    onConfirm,
    currentName,
    isGlobal,
    currentSpriteId
}) => {
    const { t } = useI18n();
    const [newName, setNewName] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setNewName(currentName);
            setError('');
        }
    }, [isOpen, currentName]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const trimmedName = newName.trim();

        if (trimmedName === currentName) {
            onClose();
            return;
        }

        // Use comprehensive validation
        const validation = validateVariableNameComplete(
            trimmedName,
            currentSpriteId,
            currentName, // Exclude current name from duplicate check
            isGlobal // isGlobal parameter
        );

        if (!validation.isValid) {
            setError(validation.errorMessage || 'Invalid variable name');
            return;
        }

        onConfirm(trimmedName);
    };

    const handleClose = () => {
        setNewName('');
        setError('');
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent
                className="!max-w-[450px] w-full p-0 flex flex-col gap-0"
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
                                <span className="font-medium">Back</span>
                            </button>
                        </DialogClose>
                    </div>
                    <DialogTitle className="text-lg font-semibold text-white flex items-center gap-2">
                        <Edit3 className="h-5 w-5" />
                        Rename Variable
                    </DialogTitle>
                    <div className="w-20" /> {/* Spacer for centering */}
                </div>

                {/* Content */}
                <div className="p-6 bg-white">
                    <div className="mb-4">
                        <DialogDescription className="text-sm text-gray-600">
                            {t.ui.enterNewName} {isGlobal ? t.ui.global : t.ui.sprite} variable <span className="font-medium text-gray-900">"{currentName}"</span>.
                        </DialogDescription>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-3">
                            <Label htmlFor="variable-name" className="text-sm font-medium text-gray-700">
                                {t.ui.newVariableName}
                            </Label>
                            <Input
                                id="variable-name"
                                value={newName}
                                onChange={(e) => {
                                    setNewName(e.target.value);
                                    setError('');
                                }}
                                placeholder={t.ui.enterVariableName}
                                className={`w-full ${error ? 'border-red-500 focus:border-red-500' : ''}`}
                                autoFocus
                            />
                            {error && (
                                <p className="text-sm text-red-600 flex items-center gap-1">
                                    <span className="w-1 h-1 bg-red-600 rounded-full"></span>
                                    {error}
                                </p>
                            )}
                        </div>

                        <DialogFooter className="gap-3 pt-4">
                            <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
                                {t.common.cancel}
                            </Button>
                            <Button
                                type="submit"
                                disabled={!newName.trim() || newName.trim() === currentName}
                                className="flex-1 bg-[#4C97FF] hover:bg-[#3B82F6] text-white disabled:opacity-50"
                            >
                                {t.common.edit}
                            </Button>
                        </DialogFooter>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
};
