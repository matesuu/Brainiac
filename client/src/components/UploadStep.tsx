import { useRef, useState, DragEvent, ChangeEvent } from 'react'

interface Props {
  onFileSelected: (file: File) => void
  onContinue: () => void
  selectedFile: File | null
}

export default function UploadStep({ onFileSelected, onContinue, selectedFile }: Props) {
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFile(file: File | null | undefined) {
    if (!file) return
    onFileSelected(file)
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault()
    setDragOver(true)
  }
  function onDragLeave() {
    setDragOver(false)
  }
  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }
  function onChange(e: ChangeEvent<HTMLInputElement>) {
    handleFile(e.target.files?.[0])
  }

  return (
    <div className="step-panel">
      <span className="card-label">Step 1 of 2</span>
      <h2 className="card-heading">Upload Your Resume</h2>
      <p className="card-sub">
        Drop your resume below or click to browse. We accept PDF, DOCX, or plain TXT files.
      </p>

      <div
        className={`upload-zone${dragOver ? ' dragover' : ''}`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Upload resume drop zone"
        onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          aria-label="Upload resume"
          onChange={onChange}
          style={{ display: 'none' }}
        />
        <span className="upload-icon">📄</span>
        <span className="upload-text">Drag &amp; drop or click to upload</span>
        <span className="upload-hint">PDF · DOCX · TXT — max 10 MB</span>
      </div>

      {selectedFile && (
        <div className="upload-filename">
          <span>✅</span>
          <span>{selectedFile.name}</span>
        </div>
      )}

      <div className="btn-row">
        <button
          className="btn btn-primary"
          disabled={!selectedFile}
          onClick={onContinue}
        >
          Continue <span>→</span>
        </button>
      </div>
    </div>
  )
}
