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
        <linearGradient id="pai-agent-bg" x1="12" y1="8" x2="116" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="52%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        <linearGradient id="pai-agent-ring" x1="20" y1="16" x2="108" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#a5f3fc" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="32" fill="url(#pai-agent-bg)" />
      <rect x="6" y="6" width="116" height="116" rx="26" stroke="url(#pai-agent-ring)" strokeWidth="2.5" />
      <path
        d="M35 44.5C35 40.91 37.91 38 41.5 38H88.5C92.09 38 95 40.91 95 44.5C95 48.09 92.09 51 88.5 51H81V75.5C81 79.3 83.2 81.2 86.2 81.2C87.8 81.2 89.2 80.7 90.4 80C93.2 78.4 96.8 80.4 96.8 83.7C96.8 86.1 95.3 88.2 93.1 89.3C90.4 90.6 87.3 91.4 83.8 91.4C73.7 91.4 67.5 85.4 67.5 75.2V51H55.5V84.5C55.5 88.09 52.59 91 49 91C45.41 91 42.5 88.09 42.5 84.5V51H41.5C37.91 51 35 48.09 35 44.5Z"
        fill="white"
      />
      <circle cx="95" cy="30" r="6" fill="#fef08a" />
    </svg>
  );
}
