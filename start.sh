#!/usr/bin/env bash
# ── Brainiac dev launcher ────────────────────────────────────────────
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

# Load .env if present
if [ -f "$ROOT/.env" ]; then
  export $(grep -v '^#' "$ROOT/.env" | xargs)
fi

if [ -z "$OPENAI_API_KEY" ]; then
  echo "⚠️  OPENAI_API_KEY is not set. Copy .env.example → .env and add your key."
  exit 1
fi

echo "🚀  Starting Brainiac backend on http://localhost:8000 …"
cd "$ROOT/server"
uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

echo "⚡  Starting Brainiac frontend on http://localhost:5173 …"
cd "$ROOT/client"
npm run dev &
FRONTEND_PID=$!

# Graceful shutdown on Ctrl-C
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" SIGINT SIGTERM
wait
