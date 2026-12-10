export function Logo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 24 : 28;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        color: 'var(--color-charcoal)',
      }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="#244B3C" />
        <path
          d="M21.5 11.2C18.4 9.5 14.3 9.9 11.6 12.6C8.9 15.3 8.5 19.4 10.2 22.5"
          stroke="#F8F7F3"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M10.5 20.8C13.6 22.5 17.7 22.1 20.4 19.4C23.1 16.7 23.5 12.6 21.8 9.5"
          stroke="#DDE7DD"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="2.2" fill="#F8F7F3" />
      </svg>
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: size === 'sm' ? '1.05rem' : '1.15rem',
            letterSpacing: '-0.02em',
            color: 'var(--color-charcoal)',
          }}
        >
          FoodLoop
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: '0.6875rem',
              color: 'var(--color-warm-gray)',
              letterSpacing: '0.02em',
            }}
          >
            Surplus Redistribution
          </span>
        )}
      </span>
    </span>
  );
}
