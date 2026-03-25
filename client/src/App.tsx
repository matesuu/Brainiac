import { useState } from 'react'
import BgBlobs from './components/BgBlobs'
import GemIcon from './components/GemIcon'
import Clock from './components/Clock'
import StepIndicator from './components/StepIndicator'
import UploadStep from './components/UploadStep'
import JDStep from './components/JDStep'
import LoadingStep from './components/LoadingStep'
import ResultStep from './components/ResultStep'
import { scoreResume } from './api'
import type { AppStep, ScoreResult } from './types'

export default function App() {
  const [step, setStep] = useState<AppStep>('upload')
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<ScoreResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleScore(jd: string) {
    if (!file) return
    setError(null)
    setStep('loading')
    try {
      const data = await scoreResume(file, jd)
      setResult(data)
      setStep('result')
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        'Something went wrong. Please try again.'
      setError(msg)
      setStep('jd')
    }
  }

  function reset() {
    setStep('upload')
    setFile(null)
    setResult(null)
    setError(null)
  }

  const showIndicator = step === 'upload' || step === 'jd'

  return (
    <>
      <BgBlobs />

      <main className="page">
        {/* Brand */}
        <div className="brand">
          <GemIcon size={48} />
          <h1 className="brand-title" data-text="Brainiac">Brainiac</h1>
        </div>
        <p className="tagline">AI-Powered ATS Resume Scorer</p>

        {/* Step dots */}
        {showIndicator && (
          <StepIndicator current={step === 'upload' ? 1 : 2} />
        )}

        {/* Glass card */}
        <div className="glass-card">
          {step === 'upload' && (
            <UploadStep
              selectedFile={file}
              onFileSelected={setFile}
              onContinue={() => setStep('jd')}
            />
          )}

          {step === 'jd' && (
            <>
              {error && <div className="error-banner">⚠️ {error}</div>}
              <JDStep
                onBack={() => setStep('upload')}
                onScore={handleScore}
              />
            </>
          )}

          {step === 'loading' && <LoadingStep />}

          {step === 'result' && result && (
            <ResultStep result={result} onReset={reset} />
          )}
        </div>
      </main>

      <Clock />
    </>
  )
}
