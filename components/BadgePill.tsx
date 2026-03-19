import { BadgeThreshold } from '@/types';

const BADGE_STYLE: Record<string, string> = {
    Hot: 'badge-hot',
    Trending: 'badge-trending',
    Popular: 'badge-popular',
    New: 'badge-new',
};

interface Props {
    badge: string;
    size?: 'sm' | 'md';
    thresholds?: BadgeThreshold[];
}

export default function BadgePill({ badge, size = 'sm' }: Props) {
    const sizeClass = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';
    const styleClass = BADGE_STYLE[badge] ?? 'badge-default';

    const emoji: Record<string, string> = {
        Hot: '🔥',
        Trending: '📈',
        Popular: '⭐',
        New: '✨',
    };

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full font-semibold uppercase tracking-wide ${sizeClass} ${styleClass}`}
        >
            {emoji[badge] && <span>{emoji[badge]}</span>}
            {badge}
        </span>
    );
}
