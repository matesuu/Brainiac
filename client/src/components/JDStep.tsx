import { useState, ChangeEvent } from 'react'

interface Props {
  onBack: () => void
  onScore: (jd: string) => void
}

const MAX = 8000

export default function JDStep({ onBack, onScore }: Props) {
  const [text, setText] = useState('')

  function onChange(e: ChangeEvent<HTMLTextAreaElement>) {
    setText(e.target.value)
  }

  return (
    <div className="step-panel">
      <span className="card-label">Step 2 of 2</span>
      <h2 className="card-heading">Paste the Job Description</h2>
      <p className="card-sub">
        Copy and paste the full job description in plain text. Brainiac will compare it
        against your resume to generate an ATS score.
      </p>

      <textarea
        className="jd-textarea"
        placeholder="Paste the job description here…"
        maxLength={MAX}
        aria-label="Job description"
        value={text}
        onChange={onChange}
      />
      <div className="char-counter">
        {text.length} / {MAX}
      </div>

      <div className="btn-row">
        <button className="btn btn-ghost" onClick={onBack}>
          ← Back
        </button>
        <button
          className="btn btn-primary"
          disabled={text.trim().length < 30}
          onClick={() => onScore(text)}
        >
          Score My Resume ✨
        </button>
      </div>
    </div>
  )
}
