interface Props {
  size?: number;
  withText?: boolean;
}

/** FlowForge 标识：节点+连线抽象图形 */
export default function Logo({ size = 28, withText = true }: Props) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="ffg" x1="0" y1="0" x2="32" y2="32">
            <stop offset="0" stopColor="#00E5FF" />
            <stop offset="1" stopColor="#448AFF" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="9" height="9" rx="2" fill="url(#ffg)" />
        <rect x="20" y="3" width="9" height="9" rx="2" fill="#FF8C00" opacity="0.9" />
        <rect x="3" y="20" width="9" height="9" rx="2" fill="#B388FF" opacity="0.9" />
        <rect x="20" y="20" width="9" height="9" rx="2" fill="#1DE9B6" opacity="0.9" />
        <path
          d="M12 7.5 H20 M7.5 12 V20 M24.5 12 V20 M12 24.5 H20"
          stroke="url(#ffg)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="2.4" fill="#00E5FF" />
      </svg>
      {withText && (
        <span className="font-display text-[17px] font-bold tracking-wider text-ink-primary">
          FLOW<span className="text-brand">FORGE</span>
        </span>
      )}
    </div>
  );
}
