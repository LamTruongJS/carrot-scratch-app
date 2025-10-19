import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useI18n } from '@/contexts/i18nContext';
import { useSelectedSprite } from '@/hooks/redux';
import { useVariables } from '@/hooks/useVariables';
import { validateVariableNameComplete } from '@/utils/variableValidation';
import { Plus, ArrowLeft } from 'lucide-react';

interface VariableDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onVariableCreated?: (variable: any) => void;
}

export const VariableDialog: React.FC<VariableDialogProps> = ({
    isOpen,
    onClose,
    onVariableCreated
}) => {
    const { t } = useI18n();
    const selectedSprite = useSelectedSprite();
    const { createVariable } = useVariables(selectedSprite?.idForStage);
    const [name, setName] = useState('');
    const [scope, setScope] = useState<'global' | 'sprite'>('global');
    const [error, setError] = useState('');

    const getValidationErrorMessage = (validation: any, variableName: string) => {
        if (!validation.errorMessage) return t.ui.invalidVariableName;

        // Map validation error messages to i18n keys
        if (validation.errorMessage.includes('already exists as a global variable')) {
            return `Variable "${variableName}" ${t.ui.variableAlreadyExistsGlobal}`;
        }
        if (validation.errorMessage.includes('already exists in sprite')) {
            return `Variable "${variableName}" ${t.ui.variableAlreadyExistsSprite}`;
        }
        if (validation.errorMessage.includes('already exists in this sprite')) {
            return `Variable "${variableName}" ${t.ui.variableAlreadyExistsThisSprite}`;
        }
        if (validation.errorMessage.includes('cannot be empty')) {
            return t.ui.variableNameCannotBeEmpty;
        }
        if (validation.errorMessage.includes('50 characters or less')) {
            return t.ui.variableNameTooLong;
        }
        if (validation.errorMessage.includes('invalid characters')) {
            return t.ui.variableNameInvalidCharacters;
        }

        return validation.errorMessage;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const isGlobal = scope === 'global';
        const trimmedName = name.trim();
        console.log('VariableDialog handleSubmit called', { name: trimmedName, scope, isGlobal });

        // Use comprehensive validation
        const validation = validateVariableNameComplete(
            trimmedName,
            selectedSprite?.idForStage,
            undefined, // excludeVariableName
            isGlobal // isGlobal parameter
        );

        if (!validation.isValid) {
            setError(getValidationErrorMessage(validation, trimmedName));
            return;
        }

        try {
            console.log('Creating variable:', trimmedName, isGlobal);
            createVariable(trimmedName, isGlobal, 'variable');

            console.log('Variable created successfully');
            onVariableCreated?.({ name: trimmedName, isGlobal });
            handleClose();
        } catch (err) {
            console.error('Error creating variable:', err);
            setError(t.ui.failedToCreateVariable);
        }
    };

    const handleClose = () => {
        setName('');
        setScope('global');
        setError('');
        onClose();
    };

    const title = t?.blockly.blocks.makeVariable || 'Create a Variable';

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent
                className="!max-w-[500px] w-full p-0 flex flex-col gap-0"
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
                        <Plus className="h-5 w-5" />
                        {title}
                    </DialogTitle>
                    <div className="w-20" /> {/* Spacer for centering */}
                </div>

                {/* Content */}
                <div className="p-6 bg-white">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-3">
                            <Label htmlFor="variable-name" className="text-sm font-medium text-gray-700">
                                {t.ui.variableName}
                            </Label>
                            <Input
                                id="variable-name"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    setError('');
                                }}
                                placeholder={t.ui.myVariable}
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

                        <div className="space-y-4">
                            <Label className="text-sm font-medium text-gray-700">{t.ui.for}</Label>
                            <RadioGroup
                                value={scope}
                                onValueChange={(value: 'global' | 'sprite') => setScope(value)}
                                className="space-y-3"
                            >
                                <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-[#4C97FF] transition-all duration-200 cursor-pointer">
                                    <RadioGroupItem value="global" id="global" className="text-[#4C97FF]" />
                                    <div className="flex-1">
                                        <Label htmlFor="global" className="text-sm font-medium cursor-pointer text-gray-900">
                                            {t.ui.forAllSprites}
                                        </Label>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {t.ui.forAllSpritesDescription}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-[#4C97FF] transition-all duration-200 cursor-pointer">
                                    <RadioGroupItem value="sprite" id="sprite" className="text-[#4C97FF]" />
                                    <div className="flex-1">
                                        <Label htmlFor="sprite" className="text-sm font-medium cursor-pointer text-gray-900">
                                            {t.ui.forThisSpriteOnly} ({selectedSprite?.name || t.ui.noSpriteSelected})
                                        </Label>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {t.ui.forThisSpriteOnlyDescription}
                                        </p>
                                    </div>
                                </div>
                            </RadioGroup>
                        </div>

                        <DialogFooter className="gap-3 pt-4">
                            <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
                                {t?.common.cancel || 'Cancel'}
                            </Button>
                            <Button type="submit" className="flex-1 bg-[#4C97FF] hover:bg-[#3B82F6] text-white">
                                {t?.common.add || 'Add Variable'}
                            </Button>
                        </DialogFooter>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
};
