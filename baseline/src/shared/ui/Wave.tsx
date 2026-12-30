export function Wave() {
  return (
    <svg className="wave" viewBox="0 0 680 170" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="wave" x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="#8366ff" stopOpacity="0" />
          <stop offset=".35" stopColor="#7853ff" />
          <stop offset=".72" stopColor="#a187ff" />
          <stop offset="1" stopColor="#7954ff" stopOpacity=".3" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#wave)" strokeWidth=".8">
        {Array.from({ length: 42 }, (_, i) => {
          const t = i / 41
          return <path key={i} opacity={0.32 + t * 0.42}
            d={`M0 ${112 - 64*t} C150 ${130 - 130*t} 188 ${16 + 116*t} 306 ${86 + 32*t}
              S476 ${138 - 215*t} 605 ${58 + 50*t} Q650 ${10 + 153*t} 700 ${36 + 80*t}`} />
        })}
      </g>
    </svg>
  )
}
