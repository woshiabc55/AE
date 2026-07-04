import type { MaidProfile, Maid } from '@/types';
import type { StoryNode } from '@/types';
import { getOutfit } from '@/data/outfits';

interface MaidPortraitProps {
  maid: Maid | MaidProfile;
  size?: number;
  expression?: StoryNode['expression'];
  animate?: boolean;
  className?: string;
}

// 自绘 SVG 立绘：风格化的二次元女仆头像
// 通过女仆主题色/发色/眼色 + 当前服装颜色组合生成
export default function MaidPortrait({
  maid,
  size = 240,
  expression = 'smile',
  animate = true,
  className = '',
}: MaidPortraitProps) {
  const profile = maid as MaidProfile;
  const currentOutfit = profile.currentOutfit || maid.defaultOutfit;
  const dress = getOutfit(currentOutfit.dress);
  const hair = getOutfit(currentOutfit.hair);
  const accessory = getOutfit(currentOutfit.accessory);
  const dressColor = dress?.color || maid.themeColor;
  const hairColor = maid.hairColor;
  const eyeColor = maid.eyeColor;
  const skinColor = '#FFE4D6';
  const cheekColor = '#FFB7C5';

  // 表情参数
  const mouthPath = (() => {
    switch (expression) {
      case 'happy': return 'M82 138 Q100 156 118 138';
      case 'shy': return 'M88 140 Q100 148 112 140';
      case 'think': return 'M86 142 L114 142';
      case 'surprise': return 'M100 142 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0';
      case 'sad': return 'M84 144 Q100 134 116 144';
      default: return 'M84 140 Q100 150 116 140'; // smile
    }
  })();

  const eyeY = 110;
  const blinkClass = animate ? 'animate-breath' : '';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 240"
      className={`${className} ${blinkClass}`}
      style={{ filter: 'drop-shadow(0 6px 14px rgba(255,145,170,0.25))' }}
    >
      <defs>
        <radialGradient id={`bg-${maid.id}`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={maid.themeColor} stopOpacity="0.4" />
          <stop offset="100%" stopColor={maid.themeColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`hair-${maid.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={hairColor} />
          <stop offset="100%" stopColor={hairColor} stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id={`dress-${maid.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={dressColor} />
          <stop offset="100%" stopColor={dressColor} stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* 背景光晕 */}
      <ellipse cx="100" cy="120" rx="100" ry="120" fill={`url(#bg-${maid.id})`} />

      {/* 后发 */}
      <path d={`M50 100 Q40 160 60 220 L140 220 Q160 160 150 100 Q150 60 100 50 Q50 60 50 100 Z`} fill={`url(#hair-${maid.id})`} />

      {/* 身体/服装 */}
      <path d="M55 200 Q55 175 70 165 L130 165 Q145 175 145 200 L145 240 L55 240 Z" fill={`url(#dress-${maid.id})`} />
      {/* 围裙白边 */}
      <path d="M75 175 L125 175 L125 240 L75 240 Z" fill={dress?.accent || '#FFFCFD'} opacity="0.5" />
      {/* 领口蝴蝶结 */}
      <path d="M88 168 L100 175 L112 168 L112 178 L100 175 L88 178 Z" fill={dress?.accent || '#FFFCFD'} />
      <circle cx="100" cy="174" r="3" fill={maid.themeColor} />

      {/* 脖子 */}
      <rect x="92" y="148" width="16" height="22" rx="6" fill={skinColor} />

      {/* 脸 */}
      <ellipse cx="100" cy="115" rx="38" ry="42" fill={skinColor} />

      {/* 前发/刘海 */}
      <path d="M62 100 Q60 70 100 60 Q140 70 138 100 Q130 85 110 88 Q115 80 110 75 Q100 88 90 75 Q85 80 90 88 Q70 85 62 100 Z" fill={`url(#hair-${maid.id})`} />
      <path d="M62 100 Q64 88 75 85 Q72 95 70 110 Z" fill={`url(#hair-${maid.id})`} />
      <path d="M138 100 Q136 88 125 85 Q128 95 130 110 Z" fill={`url(#hair-${maid.id})`} />

      {/* 双马尾/侧马尾装饰 */}
      {hair?.id === 'twin-ribbon' && (
        <>
          <ellipse cx="48" cy="120" rx="12" ry="32" fill={`url(#hair-${maid.id})`} />
          <ellipse cx="152" cy="120" rx="12" ry="32" fill={`url(#hair-${maid.id})`} />
          <path d="M40 100 L56 95 L56 110 Z" fill={maid.themeColor} />
          <path d="M160 100 L144 95 L144 110 Z" fill={maid.themeColor} />
        </>
      )}
      {hair?.id === 'side-tail' && (
        <ellipse cx="150" cy="130" rx="14" ry="38" fill={`url(#hair-${maid.id})`} />
      )}
      {hair?.id === 'long-straight' && (
        <>
          <rect x="50" y="90" width="14" height="120" rx="6" fill={`url(#hair-${maid.id})`} />
          <rect x="136" y="90" width="14" height="120" rx="6" fill={`url(#hair-${maid.id})`} />
        </>
      )}
      {hair?.id === 'bob-bangs' && (
        <path d="M58 100 Q56 140 70 155 L130 155 Q144 140 142 100 Q140 130 100 130 Q60 130 58 100 Z" fill={`url(#hair-${maid.id})`} />
      )}

      {/* 耳朵 */}
      <ellipse cx="63" cy="118" rx="4" ry="6" fill={skinColor} />
      <ellipse cx="137" cy="118" rx="4" ry="6" fill={skinColor} />

      {/* 腮红 */}
      <ellipse cx="76" cy="128" rx="8" ry="5" fill={cheekColor} opacity="0.5" />
      <ellipse cx="124" cy="128" rx="8" ry="5" fill={cheekColor} opacity="0.5" />

      {/* 眼睛 */}
      <g>
        <ellipse cx="82" cy={eyeY} rx="8" ry="11" fill="#FFFCFD" />
        <ellipse cx="118" cy={eyeY} rx="8" ry="11" fill="#FFFCFD" />
        <ellipse cx="82" cy={eyeY + 1} rx="6" ry="9" fill={eyeColor} />
        <ellipse cx="118" cy={eyeY + 1} rx="6" ry="9" fill={eyeColor} />
        <ellipse cx="83" cy={eyeY - 3} rx="2.5" ry="3" fill="#FFFCFD" />
        <ellipse cx="119" cy={eyeY - 3} rx="2.5" ry="3" fill="#FFFCFD" />
        {/* 眉毛 */}
        <path d="M74 96 Q82 92 90 96" stroke={maid.hairColor} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M110 96 Q118 92 126 96" stroke={maid.hairColor} strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>

      {/* 嘴巴 */}
      <path d={mouthPath} stroke="#C03A5F" strokeWidth="2.5" fill={expression === 'surprise' ? '#C03A5F' : 'none'} strokeLinecap="round" />

      {/* 配件 */}
      {accessory?.id === 'sakura-pin' && (
        <g transform="translate(128, 88)">
          {[0, 72, 144, 216, 288].map(a => (
            <ellipse key={a} cx="0" cy="-5" rx="3" ry="5" fill="#FFB7C5" transform={`rotate(${a})`} />
          ))}
          <circle r="2.5" fill="#F4C95D" />
        </g>
      )}
      {accessory?.id === 'snow-tiara' && (
        <g transform="translate(100, 70)">
          <path d="M-20 0 L-10 -12 L0 -4 L10 -12 L20 0 Z" fill="#A8C8E8" stroke="#FFFCFD" strokeWidth="1" />
          <circle cx="0" cy="-8" r="2" fill="#FFFCFD" />
        </g>
      )}
      {accessory?.id === 'whisk' && (
        <g transform="translate(140, 180) rotate(20)">
          <line x1="0" y1="0" x2="0" y2="40" stroke="#8B6239" strokeWidth="2" />
          <ellipse cx="0" cy="-5" rx="10" ry="14" fill="none" stroke="#C0C0C0" strokeWidth="1.5" />
        </g>
      )}
      {accessory?.id === 'bell-collar' && (
        <g transform="translate(100, 165)">
          <path d="M-12 0 Q0 8 12 0" stroke="#F4C95D" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="0" cy="4" r="4" fill="#F4C95D" />
          <circle cx="0" cy="4" r="1.5" fill="#8B6239" />
        </g>
      )}
      {accessory?.id === 'magic-wand' && (
        <g transform="translate(150, 160) rotate(35)">
          <line x1="0" y1="0" x2="0" y2="50" stroke="#C8A2C8" strokeWidth="3" />
          <path d="M0 -10 L5 -3 L12 -3 L6 3 L9 12 L0 6 L-9 12 L-6 3 L-12 -3 L-5 -3 Z" fill="#F4C95D" />
        </g>
      )}
      {accessory?.id === 'flower-crown' && (
        <g transform="translate(100, 80)">
          {[-25, -10, 5, 20].map((x, i) => (
            <g key={i} transform={`translate(${x}, 0)`}>
              {[0, 72, 144, 216, 288].map(a => (
                <ellipse key={a} cx="0" cy="-3" rx="2" ry="3.5" fill="#FFB7C5" transform={`rotate(${a})`} />
              ))}
              <circle r="1.5" fill="#F4C95D" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
