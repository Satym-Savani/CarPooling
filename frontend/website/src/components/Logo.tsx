interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

export function Logo({ variant = 'light', size = 'md' }: LogoProps) {
  const iconClass = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textClass = variant === 'dark' ? 'text-on-secondary' : 'text-secondary';

  return (
    <span className={`inline-flex items-center gap-gutter-sm ${textClass}`}>
      <svg
        className={`${iconClass} shrink-0 ${variant === 'dark' ? 'text-accent' : 'text-primary'}`}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="currentColor" />
        <path
          d="M9 20.5C9 15.8056 12.8056 12 17.5 12H23M23 12L19.5 8.5M23 12L19.5 15.5"
          stroke={variant === 'dark' ? '#002111' : '#FFFFFF'}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {variant === 'light' && <circle cx="10.5" cy="21" r="2" fill="#24A66A" />}
      </svg>
      <span className="font-headline text-title-lg tracking-tight">Carpooling</span>
    </span>
  );
}
