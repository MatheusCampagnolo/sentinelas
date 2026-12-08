"use client";

import Link from "next/link";
import { useDevices } from "@/components/devices-provider";
import { DeviceStatusBadge } from "@/components/device-status";
import { currentStatus, formatNumber, formatTimestamp, isStale, occupancy } from "@/lib/devices";

export function DeviceDetail({ id }: { id: string }) {
  const { devices, loading, error } = useDevices();
  const device = devices.find((item) => item.id_dispositivo === id);

  if (loading && !device) return <p className="text-sm text-[#6f7c72]">Carregando dispositivo…</p>;
  if (!device) return <section className="surface-panel max-w-2xl rounded-xl p-6"><h1 className="text-2xl font-semibold text-[#29362e]">Dispositivo não encontrado</h1><p className="mt-2 text-sm text-[#6f7c72]">Verifique se ele está cadastrado na resposta de GET /dispositivos.</p><Link href="/dispositivos" className="mt-4 inline-flex text-sm font-medium text-[#547b61] hover:text-[#496f58]">← Voltar à lista</Link></section>;

  const stale = isStale(device);
  const metrics = [
    [stale ? "Última ocupação registrada" : "Ocupação atual", formatNumber(occupancy(device), "%", 0)],
    ["Distância", formatNumber(device.distancia_cm, " cm")],
    ["Bateria", device.bateria == null ? "Não monitorada" : formatNumber(device.bateria, "%", 0)],
    ["Última leitura", formatTimestamp(device.ultima_leitura)],
  ];

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <Link href="/dispositivos" className="inline-flex text-sm font-medium text-[#547b61] transition hover:text-[#496f58]">← Dispositivos</Link>
      <header className="flex flex-col gap-4 rounded-xl border border-[#e4e7de] bg-[#ffffff] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6f7c72]">Detalhes do ponto</p><h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#29362e]">{device.nome || device.id_dispositivo}</h1><p className="mt-1 text-sm text-[#6f7c72]">{device.id_dispositivo} · {device.tipo || "tipo não informado"}</p></div><DeviceStatusBadge status={currentStatus(device)} /></header>
      {error && <p role="alert" className="rounded-lg border border-amber-400/25 bg-amber-400/10 p-3 text-sm text-amber-800">A última consulta falhou; os dados exibidos podem estar desatualizados.</p>}
      {isStale(device) && <p className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-sm text-amber-800">A última leitura está desatualizada.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(([label, value]) => <article key={label} className="surface-panel rounded-xl p-5"><p className="text-xs text-[#6f7c72]">{label}</p><p className="mt-3 break-words text-lg font-semibold text-[#354239]">{value}</p></article>)}</div>
      <article className="surface-panel rounded-xl p-5 sm:p-6"><h2 className="text-base font-semibold text-[#354239]">Dados técnicos</h2><dl className="mt-4 grid gap-4 border-t border-[#e4e7de] pt-4 sm:grid-cols-2"><div><dt className="text-xs text-[#778178]">Coordenadas</dt><dd className="mt-1 break-all font-mono text-sm text-[#59675c]">{device.lat != null && device.long != null ? `${device.lat}, ${device.long}` : "Não cadastradas"}</dd></div><div><dt className="text-xs text-[#778178]">Tipo</dt><dd className="mt-1 text-sm text-[#59675c]">{device.tipo || "Não informado"}</dd></div><div><dt className="text-xs text-[#778178]">Identificador</dt><dd className="mt-1 break-all font-mono text-sm text-[#59675c]">{device.id_dispositivo}</dd></div></dl></article>
    </section>
  );
}
