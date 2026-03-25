import { useEffect, useState } from 'react'

interface Props {
  score: number  // 0–100
}

const R = 60
const CIRC = 2 * Math.PI * R

export default function ScoreRing({ score }: Props) {
  const [displayed, setDisplayed] = useState(0)

  // Animate number up
  useEffect(() => {
    let frame: number
    const start = performance.now()
    const duration = 1200

    function tick(now: number) {
      const t = Math.min((now - start) / duration, 1)
      const ease = 1 - Math.pow(1 - t, 3)
      setDisplayed(Math.round(ease * score))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [score])

  const offset = CIRC - (score / 100) * CIRC

  return (
    <div className="score-ring">
      <svg width="150" height="150" viewBox="0 0 150 150">
        <circle className="score-ring-bg" cx="75" cy="75" r={R} />
        <circle
          className="score-ring-fill"
          cx="75"
          cy="75"
          r={R}
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="score-ring-text">
        <span className="score-number">{displayed}</span>
        <span className="score-label">/ 100</span>
      </div>
    </div>
  )
}
