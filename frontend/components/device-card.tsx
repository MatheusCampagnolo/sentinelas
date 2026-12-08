import Link from "next/link";
import { currentStatus, Device, formatNumber, formatTimestamp, isStale, occupancy } from "@/lib/devices";
import { DeviceStatusBadge } from "@/components/device-status";

function progressTone(status?: string | null) {
  if (status === "critico") return "bg-status-critical";
  if (status === "atencao") return "bg-status-attention";
  if (status === "ok") return "bg-status-normal";
  return "bg-status-neutral";
}

export function DeviceCard({ device }: { device: Device }) {
  const stale = isStale(device);
  const status = currentStatus(device);
  const level = occupancy(device);
  const critical = status === "critico";
  return (
    <article className="surface-panel flex min-w-0 flex-col rounded-xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e7e8d8] text-[#667269]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {device.tipo === "lixeira" ? <><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" /></> : <><path d="M3 8h18M5 8l1 12h12l1-12M8 8V5h8v3M8 12h8m-8 4h8" /></>}
            </svg>
          </span>
          <div className="min-w-0"><h2 className="truncate text-[15px] font-semibold text-[#29362e]">{device.nome || device.id_dispositivo}</h2><p className="mt-1 truncate text-xs text-[#778178]">{device.id_dispositivo} · {device.tipo || "tipo não informado"}</p></div>
        </div>
        <DeviceStatusBadge status={status} />
      </div>

      {stale && <p className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs text-amber-800">Sem leitura recente. Os valores abaixo são da última medição.</p>}

      <div className="mt-6">
        <div className="flex items-center justify-between gap-3"><span className="text-sm text-[#667269]">{stale ? "Última ocupação registrada" : "Ocupação atual"}</span><span className={`text-base font-semibold ${critical ? "text-red-800" : status === "atencao" ? "text-amber-800" : "text-[#354239]"}`}>{formatNumber(level, "%", 0)}</span></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e4e7de]"><div className={`h-full rounded-full transition-[width] duration-500 ${progressTone(status)}`} style={{ width: `${level ?? 0}%` }} /></div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#e4e7de] pt-4">
        <div><p className="text-xs text-[#778178]">Bateria</p><p className="mt-1 text-sm font-medium text-[#354239]">{device.bateria == null ? "Não monitorada" : formatNumber(device.bateria, "%", 0)}</p>{device.bateria != null && <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#e4e7de]"><div className="h-full rounded-full bg-[#5d8068]" style={{ width: `${Math.max(0, Math.min(100, device.bateria))}%` }} /></div>}</div>
        <div><p className="text-xs text-[#778178]">Última leitura</p><p className="mt-1 text-sm font-medium text-[#354239]">{formatTimestamp(device.ultima_leitura)}</p></div>
        <div><p className="text-xs text-[#778178]">Distância do sensor</p><p className="mt-1 text-sm font-medium text-[#354239]">{formatNumber(device.distancia_cm, " cm")}</p></div>
        <div><p className="text-xs text-[#778178]">Coordenadas</p><p className="mt-1 truncate text-[13px] text-[#657269]">{device.lat != null && device.long != null ? `${device.lat}, ${device.long}` : "Não cadastradas"}</p></div>
      </div>

      <Link className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#d9dfd4] bg-[#f3f5ef] px-3 text-sm font-medium text-[#38473d] transition hover:border-[#5d8068]/50 hover:bg-[#eef2e7] hover:text-[#29362e]" href={`/dispositivos/${encodeURIComponent(device.id_dispositivo)}`}>
        Ver detalhes <span aria-hidden="true" className="text-[#547b61]">↗</span>
      </Link>
    </article>
  );
}
