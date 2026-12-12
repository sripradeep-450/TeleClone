import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';

const EMOJI_GROUPS: Record<string, string[]> = {
  Smileys: [
    '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😍', '🥰', '😘',
    '😋', '😜', '🤪', '🤩', '🥳', '😎', '🤓', '🧐', '🤔', '🤫', '🤗', '🤭', '😏', '😌', '😴',
    '😢', '😭', '😤', '😠', '🤯', '😳', '🥺', '😱', '😨', '😰',
  ],
  Gestures: [
    '👍', '👎', '👏', '🙌', '🤝', '🙏', '✌️', '🤞', '🤟', '🤘', '👌', '🤌', '👋', '🤚', '💪',
    '☝️', '👆', '👇', '👈', '👉', '🫶', '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💯',
  ],
  Objects: [
    '🔥', '✨', '🎉', '🎊', '🚀', '⚡', '💡', '🎯', '🏆', '🥇', '📌', '📎', '💻', '📱', '🎧',
    '📷', '🎬', '☕', '🍕', '🍔', '🎵', '🎶', '🌟', '🌈', '☀️', '🌙', '✅', '❌', '⚠️', '💬',
  ],
};

// Curated animated SVG/GIF-style stickers & public Giphy-compatible URLs + local fallback animated SVG data URIs
function makeAnimatedBadgeGif(label: string, bg1: string, bg2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140" viewBox="0 0 220 140">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="220" height="140" rx="16" fill="url(#g)"/>
    <circle cx="40" cy="36" r="18" fill="rgba(255,255,255,0.2)">
      <animate attributeName="r" values="14;22;14" dur="2s" repeatCount="indefinite"/>
    </circle>
    <circle cx="184" cy="106" r="24" fill="rgba(255,255,255,0.16)">
      <animate attributeName="r" values="20;28;20" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    <text x="110" y="78" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="22" font-weight="700" fill="#ffffff">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const CURATED_GIFS = [
  { id: 'thumbs', title: 'Awesome! 👍', tags: 'thumbs up good nice awesome', url: makeAnimatedBadgeGif('AWESOME 👍', '#3390EC', '#1D4ED8') },
  { id: 'celebrate', title: 'Celebrate 🎉', tags: 'party celebrate congrats', url: makeAnimatedBadgeGif('PARTY 🎉', '#EC4899', '#8B5CF6') },
  { id: 'rocket', title: 'Ship It 🚀', tags: 'rocket launch ship deploy', url: makeAnimatedBadgeGif('SHIP IT 🚀', '#10B981', '#047857') },
  { id: 'fire', title: 'On Fire 🔥', tags: 'fire lit hot amazing', url: makeAnimatedBadgeGif('ON FIRE 🔥', '#F97316', '#DC2626') },
  { id: 'lol', title: 'Haha 😂', tags: 'laugh funny lol haha', url: makeAnimatedBadgeGif('HAHA 😂', '#F59E0B', '#D97706') },
  { id: 'love', title: 'Love It ❤️', tags: 'heart love thank you', url: makeAnimatedBadgeGif('LOVE IT ❤️', '#F43F5E', '#BE123C') },
  { id: 'coffee', title: 'Coffee Break ☕', tags: 'coffee break tea morning', url: makeAnimatedBadgeGif('COFFEE ☕', '#78350F', '#B45309') },
  { id: 'thinking', title: 'Thinking 🤔', tags: 'hmm think idea', url: makeAnimatedBadgeGif('THINKING 🤔', '#6366F1', '#4338CA') },
];

interface EmojiGifPickerProps {
  onSelectEmoji: (emoji: string) => void;
  onSelectGif: (gifUrl: string, title: string) => void;
}

export const EmojiGifPicker: React.FC<EmojiGifPickerProps> = ({
  onSelectEmoji,
  onSelectGif,
}) => {
  const [gifQuery, setGifQuery] = useState('');

  const filteredGifs = CURATED_GIFS.filter(
    (g) =>
      !gifQuery.trim() ||
      g.title.toLowerCase().includes(gifQuery.toLowerCase()) ||
      g.tags.toLowerCase().includes(gifQuery.toLowerCase())
  );

  return (
    <div className="w-72 rounded-2xl border border-border bg-card p-3 shadow-2xl sm:w-80">
      <Tabs defaultValue="emoji">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="emoji">Emoji</TabsTrigger>
          <TabsTrigger value="gif">GIFs</TabsTrigger>
        </TabsList>

        <TabsContent value="emoji" className="max-h-64 space-y-3 overflow-y-auto pr-1">
          {Object.entries(EMOJI_GROUPS).map(([group, emojis]) => (
            <div key={group}>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group}
              </p>
              <div className="grid grid-cols-8 gap-1">
                {emojis.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => onSelectEmoji(emoji)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-lg transition-colors hover:bg-accent"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="gif" className="space-y-2.5">
          <Input
            placeholder="Search GIFs..."
            value={gifQuery}
            onChange={(e) => setGifQuery(e.target.value)}
            className="h-8 text-xs"
          />
          <div className="grid max-h-52 grid-cols-2 gap-2 overflow-y-auto pr-1">
            {filteredGifs.map((gif) => (
              <button
                key={gif.id}
                type="button"
                onClick={() => onSelectGif(gif.url, gif.title)}
                className="group overflow-hidden rounded-xl border border-border transition-transform hover:scale-[1.02]"
              >
                <img src={gif.url} alt={gif.title} className="h-20 w-full object-cover" />
              </button>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
