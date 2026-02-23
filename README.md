# InfraWatch

Plataforma de Monitoramento de Infraestrutura Distribuída.

**Sem IA. 100% engenharia.**

---

## 🎯 Objetivo

Monitorar múltiplos servidores com foco em confiabilidade operacional e resposta rápida a incidentes:

- CPU
- Memória
- Disco
- Rede
- Uptime
- Processos
- Status (online/offline)
- Alertas automáticos

---

## 🏗 Arquitetura

```text
[ Python Agent ]
        ↓ HTTPS
[ NestJS Monitoring API ]
        ↓
[ MongoDB Atlas ]
        ↓
[ Dashboard / Admin ]
```

### Fluxo
1. O agent Python roda nos servidores monitorados.
2. Coleta métricas locais periodicamente.
3. Envia os dados via HTTPS para a API NestJS.
4. A API valida, persiste no MongoDB e dispara regras de alerta.
5. O Dashboard consulta status, histórico e alertas.

---

## 🐍 Parte 1 — Python Agent

Instalado em cada servidor monitorado.

### Responsabilidades
- Coletar métricas com `psutil`
- Coletar informações do sistema (`hostname`, OS, IP)
- Enviar dados periodicamente (ex.: a cada 10s)
- Autenticar com API Key

### Estrutura sugerida
```text
agent/
 ├── .env.example
 ├── main.py
 ├── collector.py
 ├── sender.py
 ├── config.py
 └── requirements.txt
```

### Payload enviado
```json
{
  "apiKey": "server-key",
  "hostname": "prod-server-01",
  "cpu": 42.5,
  "memory": 73.2,
  "disk": 61.4,
  "network": {
    "sent": 1023123,
    "recv": 923123
  },
  "uptime": 1923123
}
```

---

## ⚡ Parte 2 — NestJS Backend

### Módulos
```text
src/
 ├── auth/
 ├── servers/
 ├── metrics/
 ├── alerts/
 ├── dashboard/
 ├── realtime/
 └── common/
```

### 📦 Modelagem MongoDB

#### Server
```json
{
  "_id": "...",
  "name": "prod-server-01",
  "apiKey": "server-key",
  "ip": "10.0.0.10",
  "environment": "prod",
  "createdAt": "2026-02-22T00:00:00.000Z"
}
```

#### Metric
```json
{
  "serverId": "...",
  "cpu": 42.5,
  "memory": 73.2,
  "disk": 61.4,
  "networkSent": 1023123,
  "networkRecv": 923123,
  "uptime": 1923123,
  "createdAt": "2026-02-22T00:00:00.000Z"
}
```

#### Alert
```json
{
  "serverId": "...",
  "type": "CPU_HIGH",
  "value": 91.2,
  "threshold": 85,
  "resolved": false,
  "createdAt": "2026-02-22T00:00:00.000Z"
}
```

---

## 🔥 Regras de Negócio

Quando uma métrica chegar:

- CPU > 85% → cria alerta `CPU_HIGH`
- Memória > 90% → cria alerta `MEMORY_HIGH`
- Servidor sem enviar dados por mais de 30s → marca como `offline`

---

## 🛡 Segurança

- API Key por servidor
- Rate limit
- Logs estruturados
- Validação de DTO
- Guard customizado (autenticação por chave)

---

## 📊 Dashboard (Endpoints)

- `POST /metrics/ingest`
- `GET /servers`
- `GET /servers/:id/metrics?range=1h`
- `GET /servers/:id/status`
- `GET /alerts`

## ⚡ WebSocket em tempo real

- Namespace: `/metrics`
- Evento de métrica: `metric.created`
- Evento de alerta: `alert.created`

Exemplo de client (JS):

```js
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000/metrics');
socket.on('metric.created', (data) => console.log('metric', data));
socket.on('alert.created', (data) => console.log('alert', data));
```

---

## 🐳 Docker Compose (base)

Serviços principais:

- `nestjs-app`
- `mongo`

> O agent roda separado, no próprio servidor monitorado.

---

## ▶️ Como executar

### 1) API NestJS

```bash
cd api
cp .env.example .env
npm install
npm run start:dev
```

### 2) Mongo + API via Docker

```bash
docker compose up --build
```

### 3) Python Agent

```bash
cd agent
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python main.py
```

Variáveis principais do agent:

- `INFRAWATCH_API_URL`
- `INFRAWATCH_API_KEY`
- `INFRAWATCH_INTERVAL_SECONDS`
- `INFRAWATCH_REQUEST_TIMEOUT_SECONDS`
- `INFRAWATCH_VERIFY_SSL`

---

## 💎 Diferenciais Profissionais (Roadmap)

- Sistema de SLA
- Histórico com agregação
- Gráfico de média por hora
- Health score
- Exportação CSV
- Deploy com Docker

---

## 🧠 Nível do Projeto

Este projeto demonstra:

- Arquitetura distribuída
- Backend robusto
- Práticas de microserviços
- Segurança aplicada
- Monitoramento real
- Engenharia de produção

---

## 🚀 Próximos Passos

1. Adicionar autenticação de usuário para dashboard/admin.
2. Implementar resolução automática/manual de alertas.
3. Criar agregações de métricas por hora/dia.
4. Expor exportação CSV para histórico.
5. Publicar deploy com CI/CD.

---

## Licença

Definir (MIT, Apache-2.0 ou privada).
