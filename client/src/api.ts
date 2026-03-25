import axios from 'axios'
import type { ScoreResult } from './types'

const BASE = 'http://localhost:8000'

export async function scoreResume(
  file: File,
  jobDescription: string
): Promise<ScoreResult> {
  const form = new FormData()
  form.append('resume', file)
  form.append('job_description', jobDescription)

  const { data } = await axios.post<ScoreResult>(`${BASE}/score`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}
