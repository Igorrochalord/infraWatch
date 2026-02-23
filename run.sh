#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
API_BASE_URL="${INFRAWATCH_API_BASE_URL:-http://localhost:3000}"
INGEST_URL="${INFRAWATCH_API_URL:-${API_BASE_URL}/metrics/ingest}"
API_KEY="${INFRAWATCH_API_KEY:-server-key-12345}"
SERVER_NAME="${INFRAWATCH_SERVER_NAME:-$(hostname)}"
SERVER_IP="${INFRAWATCH_SERVER_IP:-127.0.0.1}"
SERVER_ENV="${INFRAWATCH_SERVER_ENV:-dev}"
WAIT_TIMEOUT_SECONDS="${INFRAWATCH_WAIT_TIMEOUT_SECONDS:-90}"

print_usage() {
  cat <<EOF
Uso: ./run.sh [up|agent|all|status]

Comandos:
  up      Sobe API+Mongo, espera health check, cadastra servidor e prepara agent
  agent   Executa apenas o Python Agent (foreground)
  all     Executa up + agent (default)
  status  Mostra status rápido da API e containers
EOF
}

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Erro: comando '$1' não encontrado."
    exit 1
  fi
}

wait_api() {
  local elapsed=0
  echo "Aguardando API em ${API_BASE_URL}/dashboard/health ..."
  until curl -fsS "${API_BASE_URL}/dashboard/health" >/dev/null 2>&1; do
    sleep 2
    elapsed=$((elapsed + 2))
    if [[ "$elapsed" -ge "$WAIT_TIMEOUT_SECONDS" ]]; then
      echo "Erro: timeout aguardando API (${WAIT_TIMEOUT_SECONDS}s)."
      exit 1
    fi
  done
  echo "API online."
}

register_server() {
  local payload
  payload=$(cat <<JSON
{"name":"${SERVER_NAME}","apiKey":"${API_KEY}","ip":"${SERVER_IP}","environment":"${SERVER_ENV}"}
JSON
)

  echo "Registrando servidor '${SERVER_NAME}' ..."
  local status_code
  status_code=$(curl -sS -o /tmp/infrawatch_server_create.json -w "%{http_code}" \
    -X POST "${API_BASE_URL}/servers" \
    -H "Content-Type: application/json" \
    -d "$payload" || true)

  if [[ "$status_code" == "200" || "$status_code" == "201" ]]; then
    echo "Servidor registrado."
  else
    echo "Aviso: resposta no cadastro (HTTP ${status_code}). Pode já existir."
  fi
}

get_server_id() {
  curl -fsS "${API_BASE_URL}/servers" | python3 -c "import json,sys; data=json.load(sys.stdin); target='${SERVER_NAME}'; print(next((str(x.get('_id','')) for x in data if x.get('name')==target), ''))"
}

prepare_agent_env() {
  cat > "${ROOT_DIR}/agent/.env" <<EOF
INFRAWATCH_API_URL=${INGEST_URL}
INFRAWATCH_API_KEY=${API_KEY}
INFRAWATCH_INTERVAL_SECONDS=${INFRAWATCH_INTERVAL_SECONDS:-10}
INFRAWATCH_REQUEST_TIMEOUT_SECONDS=${INFRAWATCH_REQUEST_TIMEOUT_SECONDS:-5}
INFRAWATCH_VERIFY_SSL=${INFRAWATCH_VERIFY_SSL:-true}
EOF
  echo "Arquivo agent/.env atualizado."
}

prepare_agent_venv() {
  if [[ ! -d "${ROOT_DIR}/agent/.venv" ]]; then
    python3 -m venv "${ROOT_DIR}/agent/.venv"
  fi

  # shellcheck disable=SC1091
  source "${ROOT_DIR}/agent/.venv/bin/activate"
  pip install -r "${ROOT_DIR}/agent/requirements.txt" >/dev/null
  deactivate
  echo "Ambiente Python do agent pronto."
}

run_agent() {
  # shellcheck disable=SC1091
  source "${ROOT_DIR}/agent/.venv/bin/activate"
  echo "Iniciando Python Agent... (Ctrl+C para parar)"
  cd "${ROOT_DIR}/agent"
  python main.py
}

do_up() {
  require_cmd docker
  require_cmd curl
  require_cmd python3

  cd "${ROOT_DIR}"
  docker compose up --build -d
  wait_api
  register_server
  prepare_agent_env
  prepare_agent_venv

  local server_id
  server_id="$(get_server_id)"

  echo
  echo "InfraWatch pronto."
  echo "API: ${API_BASE_URL}"
  if [[ -n "$server_id" ]]; then
    echo "Server ID: ${server_id}"
    echo "Métricas: ${API_BASE_URL}/servers/${server_id}/metrics?range=1h"
    echo "Status: ${API_BASE_URL}/servers/${server_id}/status"
  fi
  echo "Alerts: ${API_BASE_URL}/alerts"
  echo "WebSocket namespace: ${API_BASE_URL}/metrics"
}

do_status() {
  require_cmd docker
  require_cmd curl

  cd "${ROOT_DIR}"
  echo "Containers:"
  docker compose ps
  echo
  echo "Health API:"
  curl -sS "${API_BASE_URL}/dashboard/health" || true
  echo
}

MODE="${1:-all}"

case "$MODE" in
  up)
    do_up
    ;;
  agent)
    run_agent
    ;;
  all)
    do_up
    run_agent
    ;;
  status)
    do_status
    ;;
  -h|--help|help)
    print_usage
    ;;
  *)
    print_usage
    exit 1
    ;;
esac
