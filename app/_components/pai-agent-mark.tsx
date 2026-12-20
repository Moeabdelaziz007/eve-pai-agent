export function PaiAgentMark({
  className,
  size = 48,
}: {
  readonly className?: string;
  readonly size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      viewBox="0 0 128 128"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="pai-agent-bg" x1="8" y1="4" x2="120" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="48%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        <linearGradient id="pai-agent-ring" x1="20" y1="10" x2="108" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="50%" stopColor="#a5f3fc" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#6ee7b7" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="pai-agent-sheen" x1="64" y1="4" x2="64" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="30" fill="url(#pai-agent-bg)" />
      <path d="M30 4h68a26 26 0 0 1 26 26v14C96 60 32 60 4 44V30A26 26 0 0 1 30 4Z" fill="url(#pai-agent-sheen)" />
      <rect x="4" y="4" width="120" height="120" rx="26" stroke="url(#pai-agent-ring)" strokeWidth="2.5" />
      <path
        d="M35 44.5C35 40.91 37.91 38 41.5 38H88.5C92.09 38 95 40.91 95 44.5C95 48.09 92.09 51 88.5 51H81V75.5C81 79.3 83.2 81.2 86.2 81.2C87.8 81.2 89.2 80.7 90.4 80C93.2 78.4 96.8 80.4 96.8 83.7C96.8 86.1 95.3 88.2 93.1 89.3C90.4 90.6 87.3 91.4 83.8 91.4C73.7 91.4 67.5 85.4 67.5 75.2V51H55.5V84.5C55.5 88.09 52.59 91 49 91C45.41 91 42.5 88.09 42.5 84.5V51H41.5C37.91 51 35 48.09 35 44.5Z"
        fill="white"
      />
      <circle cx="95" cy="30" r="7" fill="#fef08a" />
      <circle cx="95" cy="30" r="3" fill="#ffffff" fillOpacity="0.85" />
    </svg>
  );
}
