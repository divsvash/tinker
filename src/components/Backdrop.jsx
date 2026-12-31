/** The sky, the sun, the drifting clouds and the paper grain. */
export function Backdrop() {
  return (
    <>
      <div className="sky" aria-hidden="true">
        <div className="sun" />
        <div className="cloud c1" />
        <div className="cloud c2" />
        <div className="cloud c3" />
        <div className="cloud fixed f1" />
        <div className="cloud fixed f2" />
        <svg className="birds" viewBox="0 0 120 40" aria-hidden="true">
          <path
            d="M4 22 q8 -8 16 0 M24 14 q7 -7 14 0 M46 26 q8 -8 16 0"
            fill="none"
            stroke="#8a6244"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  )
}
