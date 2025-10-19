import React from 'react';
import { resolveAssetUrl } from '@/utils/assetUrl';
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

interface TutorialCardProps {
    tutorial: Tutorial;
    onClick: (tutorial: Tutorial) => void;
}

const TutorialCard: React.FC<TutorialCardProps> = ({ tutorial, onClick }) => {
    const { language } = useI18n();

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'getting-started':
                return '🚀';
            case 'basics':
                return '📚';
            case 'basic':
                return '📚';
            case 'intermediate':
                return '⚡';
            case 'advanced':
                return '🔥';
            case 'prompts':
                return '💡';
            default:
                return '📖';
        }
    };
    const [imgSrc, setImgSrc] = React.useState<string | null>(null);

    React.useEffect(() => {
        let alive = true;
        (async () => {
            try {
                if (tutorial.image && !/^https?:\/\//i.test(tutorial.image)) {
                    const url = await resolveAssetUrl('images', tutorial.image);
                    if (alive) setImgSrc(url);
                } else {
                    setImgSrc(tutorial.image || null);
                    console.log('tutorial.image', tutorial.image);
                }
            } catch {
                setImgSrc(null);
            }
        })();
        return () => { alive = false; };
    }, [tutorial.image]);

    return (
        <div
            onClick={() => onClick(tutorial)}
            className="w-[300px] h-[222px] cursor-pointer transition-all duration-200 group"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick(tutorial);
                }
            }}
        >
            <div className="w-full h-full bg-white border border-gray-200 rounded-lg hover:shadow-lg hover:border-[#4C97FF] transition-all duration-200 group-hover:scale-105 relative overflow-hidden flex flex-col">
                <div className="w-full aspect-[4/3] bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center overflow-hidden relative rounded-t-lg">
                    {imgSrc ? (
                        <img
                            src={imgSrc}
                            alt={tutorial.title}
                            className="w-full h-full object-cover rounded-t-lg"
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                const parent = target.parentElement;
                                if (parent) {
                                    parent.innerHTML = `<div class="w-full h-full flex items-center justify-center text-2xl">${getCategoryIcon(tutorial.category)}</div>`;
                                }
                            }}
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">
                            {getCategoryIcon(tutorial.category)}
                        </div>
                    )}
                </div>

                <div className="px-3 py-4 text-center">
                    <h3 className="text-base font-medium text-gray-800 leading-tight line-clamp-2">
                        {language === 'vi' && tutorial.titleVi ? tutorial.titleVi : tutorial.title}
                    </h3>
                </div>
            </div>
        </div>
    );
};

export default React.memo(TutorialCard);