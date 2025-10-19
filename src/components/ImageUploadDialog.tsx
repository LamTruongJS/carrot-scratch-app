import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '@/contexts/i18nContext';
import { Upload } from 'lucide-react';

interface ImageUploadDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onImageUpload: (file: File, name: string) => Promise<void>;
    type: 'backdrop' | 'sprite';
}

const ImageUploadDialog: React.FC<ImageUploadDialogProps> = ({
    isOpen,
    onOpenChange,
    onImageUpload,
    type
}) => {
    const { t } = useI18n();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [imageName, setImageName] = useState('');
    const [previewUrl, setPreviewUrl] = useState<string>('');
    const [dragActive, setDragActive] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (file: File) => {
        if (file && file.type.startsWith('image/')) {
            setSelectedFile(file);
            setImageName(file.name.split('.')[0]); // Set default name from filename

            // Create preview URL
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        }
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragActive(false);

        const file = e.dataTransfer.files[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragActive(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragActive(false);
    };

    const handleUpload = async () => {
        if (selectedFile && imageName.trim()) {
            setIsUploading(true);
            try {
                await onImageUpload(selectedFile, imageName.trim());
                handleClose();
            } catch (error) {
                console.error('Upload failed:', error);
                // You could add error handling UI here
            } finally {
                setIsUploading(false);
            }
        }
    };

    const handleClose = () => {
        setSelectedFile(null);
        setImageName('');
        setPreviewUrl('');
        setDragActive(false);
        setIsUploading(false);
        onOpenChange(false);
    };

    const openFileDialog = () => {
        fileInputRef.current?.click();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogTitle className="text-lg font-semibold">
                    {type === 'backdrop' ? t.ui.uploadBackdrop : t.ui.uploadSprite}
                </DialogTitle>

                <div className="space-y-4">
                    {/* File Upload Area */}
                    <div className="space-y-2">
                        <Label>{t.ui.selectImageFile}</Label>
                        <div
                            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${dragActive
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-300 hover:border-gray-400'
                                }`}
                            onDrop={handleDrop}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onClick={openFileDialog}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileInputChange}
                                className="hidden"
                            />

                            {previewUrl ? (
                                <div className="space-y-2">
                                    <img
                                        src={previewUrl}
                                        alt="Preview"
                                        className="w-32 h-32 object-contain mx-auto rounded"
                                    />
                                    <p className="text-sm text-gray-600">
                                        {selectedFile?.name}
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Upload className="w-8 h-8 mx-auto text-gray-400" />
                                    <p className="text-sm text-gray-600">{t.ui.clickToSelectOrDragImage}</p>
                                    <p className="text-xs text-gray-500">{t.ui.supportsFormats}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Image Name Input */}
                    <div className="space-y-2">
                        <Label htmlFor="imageName">{t.ui.name}</Label>
                        <Input
                            id="imageName"
                            value={imageName}
                            onChange={(e) => setImageName(e.target.value)}
                            placeholder={t.ui.enterName}
                        />
                    </div>

                    {/* Preview */}
                    {previewUrl && (
                        <div className="space-y-2">
                            <Label>{t.ui.preview}</Label>
                            <div className="border rounded-lg p-4 bg-gray-50">
                                <img
                                    src={previewUrl}
                                    alt="Preview"
                                    className="w-full h-32 object-contain"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-2 pt-4">
                    <Button variant="outline" onClick={handleClose}>
                        {t.common.cancel}
                    </Button>
                    <Button
                        onClick={handleUpload}
                        disabled={!selectedFile || !imageName.trim() || isUploading}
                        className="bg-blue-500 hover:bg-blue-600"
                    >
                        {isUploading
                            ? t.ui.uploading
                            : (type === 'backdrop' ? t.ui.uploadBackdrop : t.ui.uploadSprite)}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ImageUploadDialog;
