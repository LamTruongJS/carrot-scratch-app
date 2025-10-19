import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, ArrowLeft, Trash2 } from 'lucide-react';
import type { VariableUsageInfo } from '@/utils/variableUsageCounter';
import { useI18n } from '@/contexts/i18nContext';

interface VariableDeleteDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    variableName: string;
    usageInfo: VariableUsageInfo;
    currentSpriteId?: string;
}

export const VariableDeleteDialog: React.FC<VariableDeleteDialogProps> = ({
    isOpen,
    onClose,
    onConfirm,
    variableName,
    usageInfo,
    currentSpriteId
}) => {
    const { t } = useI18n();
    const { totalUsage, usageBySprite, isGlobal } = usageInfo;

    const currentSpriteUsage = currentSpriteId ? (usageBySprite[currentSpriteId] || 0) : 0;
    const otherSpritesUsage = totalUsage - currentSpriteUsage;
    const otherSpritesCount = Object.keys(usageBySprite).filter(id => id !== currentSpriteId).length;

    const getImpactMessage = () => {
        if (totalUsage === 0) {
            return `${t.ui.variableNotUsed} "${variableName}" ${t.ui.variableNotUsedDescription}`;
        }

        let message = `${t.ui.variableNotUsed} "${variableName}" ${t.ui.variableUsedIn} ${totalUsage} ${t.ui.places}:\n\n`;

        if (currentSpriteUsage > 0) {
            message += `• ${t.ui.currentSprite}: ${currentSpriteUsage} ${t.ui.usages}\n`;
        }

        if (otherSpritesUsage > 0) {
            message += `• ${t.ui.otherSprites}: ${otherSpritesUsage} ${t.ui.usages} ${t.ui.across} ${otherSpritesCount} ${t.ui.sprite}s\n`;
        }

        if (isGlobal) {
            message += `\n${t.ui.globalVariableWarning}`;
        } else {
            message += `\n${t.ui.spriteVariableWarning}`;
        }

        return message;
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent
                className="!max-w-[500px] w-full p-0 flex flex-col gap-0"
                showCloseButton={false}
            >
                {/* Custom Header with red background */}
                <div className="flex items-center justify-between p-4 bg-red-600 text-white rounded-t-lg">
                    <div className="flex items-center gap-3">
                        <DialogClose asChild>
                            <button
                                type="button"
                                className="flex items-center gap-2 text-white hover:text-red-200 cursor-pointer transition-colors outline-0"
                            >
                                <ArrowLeft size={20} />
                                <span className="font-medium">Back</span>
                            </button>
                        </DialogClose>
                    </div>
                    <DialogTitle className="text-lg font-semibold text-white flex items-center gap-2">
                        <Trash2 className="h-5 w-5" />
                        {t.ui.deleteVariable}
                    </DialogTitle>
                    <div className="w-20" /> {/* Spacer for centering */}
                </div>

                {/* Content */}
                <div className="p-6 bg-white">
                    <div className="mb-6">
                        <DialogDescription className="text-sm text-gray-600 mb-4">
                            {t.ui.areYouSureDelete} <span className="font-medium text-gray-900">"{variableName}"</span>?
                        </DialogDescription>
                    </div>

                    <div className="mb-6">
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                                <div className="text-sm text-amber-800">
                                    <div className="whitespace-pre-wrap font-sans leading-relaxed">
                                        {getImpactMessage()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="gap-3 pt-4">
                        <Button variant="outline" onClick={onClose} className="flex-1">
                            {t.common.cancel}
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={onConfirm}
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                        >
                            {t.ui.deleteVariable}
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
};
