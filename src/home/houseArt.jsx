/** One house on the street. The lesson's colours decide roof, wall and door. */
export function HouseArt({ colour, wall, door }) {
  return (
    <svg className="house" viewBox="0 0 120 152" aria-hidden="true">
      <rect x="16" y="52" width="88" height="98" rx="11" fill={wall} stroke="#2f1a10" strokeWidth="4.5" />
      <path d="M2 58 L60 18 L118 58 Z" fill={colour} stroke="#2f1a10" strokeWidth="4.5" strokeLinejoin="round" />
      <path
        d="M47 124 h26 v18 a9 9 0 0 1 -9 9 h-8 a9 9 0 0 1 -9 -9 z"
        fill={door}
        stroke="#2f1a10"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="82" r="24" fill="#fffaf0" stroke="#2f1a10" strokeWidth="4" />
    </svg>
  )
}
