/**
 * Liquid-glass aqua hexagon gem — matches the favicon exactly.
 * Used in the brand header next to "Brainiac".
 */
export default function GemIcon({ size = 44 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      style={{ filter: 'drop-shadow(0 0 8px rgba(0,200,215,0.7))' }}
    >
      <defs>
        <linearGradient id="gem-fill" x1="0%" y1="0%" x2="60%" y2="100%">
          <stop offset="0%"   stopColor="#00e5ff" stopOpacity={0.95} />
          <stop offset="50%"  stopColor="#00c8d7" stopOpacity={0.9}  />
          <stop offset="100%" stopColor="#008fa0" stopOpacity={0.95} />
        </linearGradient>
        <linearGradient id="gem-gloss" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#ffffff" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0}   />
        </linearGradient>
      </defs>

      {/* Main gem body */}
      <polygon
        points="16,2 28,10 28,22 16,30 4,22 4,10"
        fill="url(#gem-fill)"
      />

      {/* Outer border glow */}
      <polygon
        points="16,2 28,10 28,22 16,30 4,22 4,10"
        fill="none"
        stroke="#00e5ff"
        strokeWidth={0.7}
        strokeOpacity={0.5}
      />

      {/* Top-face gloss triangle */}
      <polygon
        points="16,2 28,10 16,10"
        fill="url(#gem-gloss)"
        opacity={0.7}
      />

      {/* Specular highlight ellipse */}
      <ellipse
        cx={12}
        cy={8}
        rx={3.5}
        ry={2}
        fill="#ffffff"
        opacity={0.35}
        transform="rotate(-15 12 8)"
      />
    </svg>
  )
}
