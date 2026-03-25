import { useClock } from '../hooks/useClock'

export default function Clock() {
  const time = useClock()
  return (
    <div className="clock" aria-live="polite" aria-atomic="true">
      {time}
    </div>
  )
}
