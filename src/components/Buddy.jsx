import { useEffect, useRef, useState } from 'react'

/* The paper character who talks the kid through everything. Moods are classes
   on the svg: happy, oops. Blinking is a class that lands for a moment. */
export function Buddy({ svgRef, className = '' }) {
  const [blinking, setBlinking] = useState(false)
  const blink = useRef(0)

  useEffect(() => {
    const id = setInterval(() => {
      setBlinking(true)
      clearTimeout(blink.current)
      blink.current = setTimeout(() => setBlinking(false), 120)
    }, 4200)
    return () => {
      clearInterval(id)
      clearTimeout(blink.current)
    }
  }, [])

  const classes = ['buddy', blinking ? 'blink' : '', className].filter(Boolean).join(' ')

  return (
    <svg ref={svgRef} className={classes} viewBox="0 0 120 140" aria-hidden="true">
      <g className="buddy-body"> 
          <ellipse cx="60" cy="126" rx="30" ry="6" fill="rgba(47,26,16,.16)"/> 
          <path className="arm-l" d="M30 76 C20 74 15 68 13 61" stroke="#2f1a10" strokeWidth="5" strokeLinecap="round" fill="none"/> 
          <path className="arm-r" d="M90 76 C100 74 105 68 107 61" stroke="#2f1a10" strokeWidth="5" strokeLinecap="round" fill="none"/> 
          <path d="M28 30 h44 l16 16 v72 a8 8 0 0 1 -8 8 h-52 a8 8 0 0 1 -8 -8 v-80 a8 8 0 0 1 8 -8 z" fill="#fffaf0" stroke="#2f1a10" strokeWidth="4.5" strokeLinejoin="round"/> 
          <path d="M72 30 l16 16 h-16 z" fill="#ffc53d" stroke="#2f1a10" strokeWidth="4.5" strokeLinejoin="round"/> 
          <rect x="44" y="116" width="13" height="8" rx="4" fill="#ff6a3d" stroke="#2f1a10" strokeWidth="3"/> 
          <rect x="63" y="116" width="13" height="8" rx="4" fill="#ff6a3d" stroke="#2f1a10" strokeWidth="3"/> 
          <circle cx="52" cy="66" r="5.4" fill="#2f1a10" className="eye"/> 
          <circle cx="72" cy="66" r="5.4" fill="#2f1a10" className="eye"/> 
          <circle cx="53.6" cy="64" r="1.6" fill="#fff"/> 
          <circle cx="73.6" cy="64" r="1.6" fill="#fff"/> 
          <circle cx="43" cy="78" r="5.5" fill="#ff6a3d" opacity=".38"/> 
          <circle cx="81" cy="78" r="5.5" fill="#ff6a3d" opacity=".38"/> 
          <path className="mouth-idle" d="M55 82 q7 6 14 0" stroke="#2f1a10" strokeWidth="3.6" strokeLinecap="round" fill="none"/> 
          <path className="mouth-happy" d="M54 80 q8 12 16 0 z" fill="#2f1a10"/> 
          <ellipse className="mouth-oops" cx="62" cy="85" rx="4.2" ry="5" fill="#2f1a10"/> 
        </g>
    </svg>
  )
}
