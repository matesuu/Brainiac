export interface ScoreResult {
  score: number                  // 0–100
  verdict: string                // "Strong Match" | "Good Match" | "Fair Match" | "Weak Match"
  summary: string                // 2-3 sentence overall assessment
  matched_keywords: string[]
  missing_keywords: string[]
  suggestions: string[]          // bullet-style improvement tips
}

export type AppStep = 'upload' | 'jd' | 'loading' | 'result'
