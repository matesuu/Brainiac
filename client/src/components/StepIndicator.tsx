interface Props {
  current: 1 | 2
}

export default function StepIndicator({ current }: Props) {
  return (
    <div className="steps" aria-label="Progress">
      <div className={`step-dot${current === 1 ? ' active' : ''}`} />
      <div className="step-line" />
      <div className={`step-dot${current === 2 ? ' active' : ''}`} />
    </div>
  )
}
