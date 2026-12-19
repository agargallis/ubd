import { cn } from '@/lib/utils';

// Emoji σε στυλ iOS σε κάθε συσκευή (εικόνες από το emoji-datasource-apple, στο /public/emoji)
const EMOJI_FILES = {
  '❤️': '2764-fe0f',
};

const AppleEmoji = ({ emoji, className }) => (
  <img
    src={`/emoji/${EMOJI_FILES[emoji]}.png`}
    alt={emoji}
    draggable="false"
    className={cn('inline-block h-[1.2em] w-[1.2em] select-none align-[-0.25em]', className)}
  />
);

export default AppleEmoji;
