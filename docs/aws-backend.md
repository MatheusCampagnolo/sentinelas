# AWS backend

This page is the repository's reference for the AWS resources and API contracts used by Sentinelas. Resource names and deployment behavior come from the team's project records and the Lambda code shared during implementation. The group reports that the website is published at <https://sentinelas-iot.vercel.app> and that the critical Discord alert was deployed and validated on a phone. The AWS account was not queried while preparing this document; confirm live Console settings before changing or redeploying a function.

## Recorded environment

| Resource | Recorded value / role |
|---|---|
| Region | `sa-east-1` (South America, São Paulo) |
| API | API Gateway HTTP API, `sentinelas-api` |
| API base URL | `https://e5rd5fpsvh.execute-api.sa-east-1.amazonaws.com` |
| Ingestion route | `POST /leituras` → Lambda `ingestaLeitura` |
| Status route | `GET /dispositivos` → Lambda `obterStatus` |
| Queue | SQS `fila-leituras` |
| Optional dead-letter queue | `fila-leituras-dlq` (the project record marks this optional; verify whether it exists) |
| Processing function | Lambda `processarLeitura`, invoked by SQS |
| DynamoDB tables | `Dispositivos` and `Leituras` |

The recorded end-to-end checks include a 65% reading processed through SQS and returned as `atencao` (September 18, 2026), and the team's November 13 report that the critical Discord alert was validated. These are test records from different dates, not a live health check.

The Lambda source code and AWS infrastructure definition are not currently in this Git repository. No Terraform, AWS SAM, or CDK template is included. The functions are managed in the AWS Console, so their live code, environment variables, permissions, triggers, CORS settings, and queue retry configuration cannot be reproduced from a clone yet. Do not upload code from this repository over a live function until the current Console version has been exported and reviewed.

## Request and response flow

```mermaid
sequenceDiagram
  participant E as ESP32 sensor
  participant A as API Gateway HTTP API
  participant I as ingestaLeitura Lambda
  participant Q as SQS fila-leituras
  participant P as processarLeitura Lambda
  participant D as DynamoDB
  participant R as obterStatus Lambda
  participant C as Dashboard / scale ESP32
  participant X as Discord channel / phone

  E->>A: POST /leituras + x-api-key + JSON
  A->>I: invoke ingestion
  I->>I: validate key and required fields
  I->>Q: enqueue reading
  I-->>E: HTTP 202 accepted
  Q->>P: deliver message (may retry)
  P->>D: write Leituras and update Dispositivos
  P->>X: POST alert when status enters critico
  C->>A: GET /dispositivos
  A->>R: invoke status function
  R->>D: read current device records
  R-->>C: HTTP 200 JSON array
```

`202 Accepted` means the ingestion step queued the message; it does not guarantee that processing or persistence has completed. SQS uses at-least-once delivery, so the processing function should be safe to retry and should not create duplicate history or let older readings overwrite newer state.

## API contracts

### `POST /leituras`

Full URL:

```text
https://e5rd5fpsvh.execute-api.sa-east-1.amazonaws.com/leituras
```

Headers:

```text
Content-Type: application/json
x-api-key: <the local ingestion key>
```

Example body:

```json
{
  "id_dispositivo": "lixeira_01",
  "tipo": "lixeira",
  "nivel_ocupacao": 43.5,
  "distancia_cm": 20.0,
  "bateria": 100
}
```

The key is validated by `ingestaLeitura` according to the project record. Do not put it in this document, Git, screenshots, the frontend, or a `NEXT_PUBLIC_*` variable. The ESP32 sketch reads it from the ignored `firmware/esp32-sensor/config.local.h` file.

The sensor sends the ID, type, occupancy, distance, and battery value. `ingestaLeitura` adds a millisecond `timestamp` and UUID `id_leitura` before enqueueing the reading; `processarLeitura` uses those stable values for persistence and duplicate handling. Device name and coordinates are maintained in `Dispositivos`, not sent by the sensor.

### `GET /dispositivos`

Full URL:

```text
https://e5rd5fpsvh.execute-api.sa-east-1.amazonaws.com/dispositivos
```

The dashboard and scale ESP32 call this route without an API key. It returns an array of current device records, for example:

```json
[
  {
    "id_dispositivo": "lixeira_01",
    "nome": "Demo waste bin",
    "tipo": "lixeira",
    "lat": -23.09,
    "long": -47.22,
    "nivel_ocupacao": 43.5,
    "distancia_cm": 20.0,
    "bateria": 100,
    "status_atual": "ok",
    "ultima_leitura": 1792804578992
  }
]
```

`ultima_leitura` is Unix time in milliseconds. `long` is the API field name for longitude. A record without valid numeric coordinates remains available to the device list but is omitted from the map and route. Since this route is unauthenticated, do not store sensitive or personally identifying information in device records.

## DynamoDB model

| Table | Partition key | Sort key | Purpose |
|---|---|---|---|
| `Dispositivos` | `id_dispositivo` (String) | — | Static metadata plus the latest reading and computed status. |
| `Leituras` | `id_dispositivo` (String) | `timestamp` (Number, milliseconds) | Historical readings per device. |

The current-state endpoint reads `Dispositivos`; the dashboard does not query `Leituras`. The project record describes `obterStatus` as scanning the current-state table, which is sufficient for the small academic prototype but should be revisited if the number of devices grows.

## Lambda and queue responsibilities

- **`ingestaLeitura`:** validate JSON, required fields, numeric bounds, and `x-api-key`; send the accepted reading to `fila-leituras`. Keep the API key in a server-side Lambda environment variable, never in logs.
- **`processarLeitura`:** derive status from the configured thresholds (`ok` < 60%, `atencao` ≥ 60% and < 80%, `critico` ≥ 80%); conditionally persist history and update the latest state only for a newer timestamp. On transition to `critico`, keep an `alerta_pendente` value on the device record while sending the webhook, then remove it after a successful Discord response. A failed send leaves the SQS message retryable.
- **`obterStatus`:** return the current-state records as JSON and configure CORS for the exact dashboard origins.
- **Discord:** the group reports the webhook is configured as Lambda environment variable `DISCORD_WEBHOOK_URL` and validated on a phone. The dashboard does not send the notification; `processarLeitura` sends it on the critical-state transition. Keep the webhook URL out of frontend variables, firmware, Git, screenshots, and logs.
- **SQS/DLQ:** `fila-leituras` is part of the recorded pipeline. The dead-letter queue is optional in the notes; verify its actual existence, redrive policy, and `maxReceiveCount` in the Console.

Each Lambda should use its own execution role with only the actions it needs: ingestion sends messages to SQS; processing consumes SQS and reads/writes the two tables; status reads `Dispositivos`. Confirm the actual policies in IAM before relying on these expectations.

The pending alert is stored temporarily in the `Dispositivos` item and removed after Discord returns success. SQS retries can recover a failed send; a rare failure after Discord accepts the message but before DynamoDB clears the pending attribute can produce a duplicate. The current handler and infrastructure remain Console-managed and are not yet versioned in this repository. The live implementation should be exported and reviewed before this repository is treated as deployable.

### Repeat the critical-alert demo

1. Check `GET /dispositivos` and confirm the target device is not already `critico`. If it is critical, produce a valid reading below 80% first; no new notification is expected while the status remains critical.
2. Raise the occupancy to 80% or more using the sensor or a controlled API request with the real `x-api-key` kept local. Do not place the API key in screenshots or shared notes.
3. Confirm the device becomes `critico`, a Discord message arrives on the subscribed phone, and the `alerta_pendente` attribute is removed from the DynamoDB device item after success.
4. Keep sending critical readings. They should not produce one new Discord message per reading.
5. Return below 80%, then cross the critical threshold again. A new entry into critical should produce a new alert.
6. If the message does not arrive, inspect `processarLeitura` CloudWatch logs, SQS retries/DLQ, and the device's pending attribute. Never log or copy `DISCORD_WEBHOOK_URL` while troubleshooting.

The team reports that this alert behavior was validated on November 13, 2026. The steps above are a repeatable demonstration checklist, not a new independent test result.

## Test from PowerShell

Set the API base URL and a local key without saving the key in the repository:

```powershell
$env:SENTINELAS_API_BASE_URL = "https://e5rd5fpsvh.execute-api.sa-east-1.amazonaws.com"
$env:SENTINELAS_API_KEY = "XXXX"

$reading = @{
  id_dispositivo = "lixeira_01"
  tipo = "lixeira"
  nivel_ocupacao = 43.5
  distancia_cm = 20.0
  bateria = 100
} | ConvertTo-Json

Invoke-RestMethod `
  -Method Post `
  -Uri "$($env:SENTINELAS_API_BASE_URL)/leituras" `
  -Headers @{ "x-api-key" = $env:SENTINELAS_API_KEY } `
  -ContentType "application/json" `
  -Body $reading

Invoke-RestMethod -Method Get -Uri "$($env:SENTINELAS_API_BASE_URL)/dispositivos"
```

Replace `XXXX` in the current PowerShell session with the actual key. The example value is deliberately invalid. Check the HTTP response, then verify the asynchronous path in the AWS Console: **API Gateway → sentinelas-api → Routes**, **Lambda → Monitor / CloudWatch logs**, **SQS → fila-leituras → Monitoring**, and **DynamoDB → Dispositivos / Leituras → Explore table items**. The queue message may disappear quickly when the consumer is working. The final check is the updated JSON from `GET /dispositivos`.

## Console checks before a presentation

Select `sa-east-1`, then confirm:

1. Both API routes exist and point to the expected Lambda functions.
2. The deployed Lambda functions, runtime, environment variables, execution roles, and triggers match this document.
3. `processarLeitura` is subscribed to `fila-leituras`; check the DLQ separately if one was created.
4. DynamoDB table names and keys match the model above.
5. HTTP API CORS allows the local dashboard origin and the actual deployed site origin for `GET`.
6. The `GET /dispositivos` response contains the test device and its expected coordinates/status.
7. `processarLeitura` has the private `DISCORD_WEBHOOK_URL` environment variable and the phone receives an alert only on entry into `critico`.
8. The dashboard is available at <https://sentinelas-iot.vercel.app> and the HTTP API CORS configuration allows its origin.

Do not commit or publish API keys, webhook URLs, AWS credentials, or local firmware configs. The API key shown as `XXXX` is a placeholder, not a working credential.
