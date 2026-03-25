import type { ScoreResult } from '../types'
import ScoreRing from './ScoreRing'

interface Props {
  result: ScoreResult
  onReset: () => void
}

function verdictClass(verdict: string): string {
  if (verdict.toLowerCase().includes('strong')) return 'verdict-strong'
  if (verdict.toLowerCase().includes('good'))   return 'verdict-good'
  if (verdict.toLowerCase().includes('fair'))   return 'verdict-fair'
  return 'verdict-weak'
}

function verdictEmoji(verdict: string): string {
  if (verdict.toLowerCase().includes('strong')) return '🟢'
  if (verdict.toLowerCase().includes('good'))   return '🔵'
  if (verdict.toLowerCase().includes('fair'))   return '🟡'
  return '🔴'
}

export default function ResultStep({ result, onReset }: Props) {
  const { score, verdict, summary, matched_keywords, missing_keywords, suggestions } = result

  return (
    <div className="result-card">
      <span className="card-label">ATS Score Result</span>
      <h2 className="card-heading">Here's how you stack up</h2>

      <div className="score-ring-wrap">
        <ScoreRing score={score} />
      </div>

      <div className={`verdict-badge ${verdictClass(verdict)}`}>
        <span>{verdictEmoji(verdict)}</span>
        <span>{verdict}</span>
      </div>

      <div className="result-section">
        <h3>Summary</h3>
        <p>{summary}</p>
      </div>

      {matched_keywords.length > 0 && (
        <div className="result-section">
          <h3>Matched Keywords</h3>
          <div className="keyword-chips">
            {matched_keywords.map(k => (
              <span key={k} className="chip chip-match">{k}</span>
            ))}
          </div>
        </div>
      )}

      {missing_keywords.length > 0 && (
        <div className="result-section">
          <h3>Missing Keywords</h3>
          <div className="keyword-chips">
            {missing_keywords.map(k => (
              <span key={k} className="chip chip-missing">{k}</span>
            ))}
          </div>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="result-section">
          <h3>Improvement Tips</h3>
          <ul className="suggestions-list">
            {suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="btn-row">
        <button className="btn btn-primary" onClick={onReset}>
          Score Another Resume ↩
        </button>
      </div>
    </div>
  )
}
