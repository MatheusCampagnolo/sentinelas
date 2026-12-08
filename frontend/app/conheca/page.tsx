import Link from "next/link";

const steps = [
  { number: "01", title: "Coleta de dados", text: "O sensor ultrassônico HC-SR04 mede a distância até o conteúdo. O ESP32 reúne amostras e estima a ocupação do dispositivo.", icon: "sensor" },
  { number: "02", title: "Comunicação", text: "A cada dois segundos, o ESP32 envia uma leitura por HTTPS para a API do SENTINELAS.", icon: "signal" },
  { number: "03", title: "Processamento", text: "A leitura passa pela API, é enfileirada para processamento e atualiza o registro do dispositivo e seu histórico.", icon: "data" },
  { number: "04", title: "Monitoramento", text: "O painel consulta os dispositivos periodicamente e classifica a ocupação como normal, atenção ou crítica.", icon: "monitor" },
  { number: "05", title: "Planejamento", text: "O mapa ajuda a localizar os pontos. O planejamento de rota usa coordenadas disponíveis e estimativas do serviço de rotas.", icon: "route" },
] as const;

const team = ["Matheus Messias", "Rafaella Augusto", "Felipe Campos", "Mariana Luckner", "Lyan"];

function LineIcon({ name }: { name: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "sensor") return <svg viewBox="0 0 24 24" {...common}><path d="M12 3v3m0 12v3M3 12h3m12 0h3M7.8 7.8l2.1 2.1m4.2 4.2 2.1 2.1m0-8.4-2.1 2.1m-4.2 4.2-2.1 2.1"/><circle cx="12" cy="12" r="3"/></svg>;
  if (name === "signal") return <svg viewBox="0 0 24 24" {...common}><path d="M5 9a10 10 0 0 1 14 0M8 12a6 6 0 0 1 8 0m-5 3a2 2 0 0 1 2 0M12 18h.01"/></svg>;
  if (name === "data") return <svg viewBox="0 0 24 24" {...common}><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5m-16 7v7c0 1.7 3.6 3 8 3 2.1 0 4-.3 5.5-.9"/></svg>;
  if (name === "monitor") return <svg viewBox="0 0 24 24" {...common}><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4m-5-8 3-3 2 2 4-5"/></svg>;
  if (name === "route") return <svg viewBox="0 0 24 24" {...common}><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h3a3 3 0 0 0 3-3V9a3 3 0 0 1 3-3"/></svg>;
  return <svg viewBox="0 0 24 24" {...common}><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.3 1.7c-1.1 1-1.8 1.3-1.8 2.8m0 3h.01"/></svg>;
}

export default function ConhecaPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-16 pb-8 sm:space-y-24">
      <section className="overflow-hidden rounded-xl bg-[#e7e8d8] px-6 py-9 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#547b61]"><span className="h-px w-7 bg-[#5d8068]"/>Apresentação do projeto</p>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#29362e] sm:text-6xl">SENTINELAS</h1>
            <p className="mt-3 text-xl font-medium text-[#667269] sm:text-2xl">Monitoramento urbano inteligente.</p>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-[#657269] sm:text-base">Um sistema conectado para acompanhar lixeiras e bueiros, reconhecer pontos que pedem atenção e apoiar o planejamento da manutenção urbana. O SENTINELAS transforma medições em informação acessível para decisões mais preventivas.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link href="/mapa" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#5d8068] px-4 text-sm font-semibold text-white transition hover:bg-[#496f58]">Explorar o mapa <span aria-hidden="true">↗</span></Link><Link href="/dispositivos" className="inline-flex min-h-11 items-center rounded-lg border border-[#d9dfd4] px-4 text-sm font-medium text-[#38473d] transition hover:bg-white/5">Ver dispositivos</Link></div>
          </div>
          <div className="mx-auto w-full max-w-sm border-l border-[#b5c7b0] pl-5 sm:pl-7">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#667269]">Da leitura à ação</p>
            <ol className="space-y-5">
              {[{ n: "01", title: "Sensor", detail: "Mede a ocupação do ponto" }, { n: "02", title: "AWS", detail: "Processa e atualiza os dados" }, { n: "03", title: "Equipe", detail: "Visualiza prioridades no painel" }].map((item) => <li key={item.n} className="flex items-start gap-4"><span className="pt-0.5 text-xs font-semibold text-[#547b61]">{item.n}</span><span><strong className="block text-sm font-semibold text-[#354239]">{item.title}</strong><span className="mt-1 block text-sm text-[#667269]">{item.detail}</span></span></li>)}
            </ol>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-7 max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5d8068]">O desafio urbano</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#29362e] sm:text-3xl">Cuidar melhor começa por saber onde agir.</h2><p className="mt-3 text-[15px] leading-7 text-[#667269]">Sem visibilidade contínua, o acúmulo de resíduos e os pontos que precisam de acompanhamento preventivo podem passar despercebidos. Priorizar atendimentos também se torna mais difícil quando a informação está dispersa.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[{n:"01",t:"Acúmulo de resíduos",d:"A ocupação muda ao longo do tempo e requer acompanhamento."},{n:"02",t:"Pontos de coleta",d:"Lixeiras precisam de visibilidade para apoiar a manutenção."},{n:"03",t:"Prevenção urbana",d:"Bueiros também pedem atenção preventiva e acompanhamento."},{n:"04",t:"Prioridades claras",d:"Dados centralizados ajudam a identificar locais que exigem atenção."}].map((item)=><article key={item.n} className="surface-panel rounded-xl p-5"><span className="text-xs font-semibold tracking-widest text-[#547b61]">{item.n}</span><h3 className="mt-5 text-base font-semibold text-[#354239]">{item.t}</h3><p className="mt-2 text-sm leading-6 text-[#6f7c72]">{item.d}</p></article>)}</div>
        <div className="mt-4 flex gap-3 rounded-xl border border-[#5d8068]/20 bg-[#5d8068]/[.06] p-4 sm:p-5"><span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#5d8068]/10 text-[#547b61]"><LineIcon name="about"/></span><p className="text-sm leading-6 text-[#657269]">O SENTINELAS reúne a telemetria dos dispositivos em um painel centralizado, oferecendo uma leitura mais clara dos pontos monitorados para apoiar a gestão e a manutenção urbana.</p></div>
      </section>

      <section>
        <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5d8068]">Do sensor à informação</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#29362e] sm:text-3xl">Como funciona</h2></div><p className="max-w-md text-sm leading-6 text-[#6f7c72]">Uma cadeia conectada que atualiza o estado dos dispositivos e o apresenta no dashboard.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{steps.map((step)=><article key={step.number} className="surface-panel relative rounded-xl p-5"><div className="flex items-center justify-between"><span className="text-xs font-semibold tracking-widest text-[#547b61]">{step.number}</span><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#cadabf]/55 text-[#547b61]"><span className="h-5 w-5"><LineIcon name={step.icon}/></span></span></div><h3 className="mt-5 text-base font-semibold text-[#354239]">{step.title}</h3><p className="mt-2 text-sm leading-6 text-[#667269]">{step.text}</p></article>)}</div>
        <p className="mt-3 text-sm leading-6 text-[#778178]">Os status refletem a ocupação estimada. O planejamento de rota é uma ferramenta de apoio e usa as coordenadas disponíveis e estimativas de trajeto; não representa despacho automático nem considera condições de trânsito em tempo real.</p>
      </section>

      <section>
        <div className="mb-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5d8068]">Quem desenvolve</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#29362e] sm:text-3xl">Conheça nossa equipe</h2>
          {/* <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6f7c72]">Cinco integrantes, unidos pelo desenvolvimento de uma proposta de tecnologia aplicada à cidade.</p> */}
          </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{team.map((name,index)=>{const initials=name.split(" ").map((part)=>part[0]).join("").slice(0,2).toUpperCase();return <article key={name} className="surface-panel rounded-xl p-4 sm:p-5"><div className="grid aspect-[4/4.5] place-items-center overflow-hidden rounded-lg bg-[#e7e8d8]"><span className="text-4xl font-semibold tracking-tight text-[#354239]">{initials}</span></div><h3 className="mt-4 text-base font-semibold text-[#354239]">{name}</h3><p className="mt-1 text-xs text-[#778178]">Equipe de desenvolvimento</p></article>})}</div>
        {/* <p className="mt-3 text-sm text-[#778178]">Os avatares tipográficos podem ser substituídos por fotografias da equipe futuramente.</p> */}
      </section>

      <section className="rounded-xl bg-[#e7e8d8] p-6 sm:p-9"><div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-center"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#547b61]">Tecnologia a serviço do cuidado</p><h2 className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight text-[#29362e] sm:text-3xl">Dados que ajudam a orientar a manutenção urbana.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-[#657269]">O propósito do SENTINELAS é apoiar o monitoramento inteligente, a prevenção e a organização do atendimento, usando conectividade e informação para contribuir com a sustentabilidade e a qualidade de vida urbana.</p></div><Link href="/mapa" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#496f58] px-4 text-sm font-semibold text-white transition hover:bg-[#3e624c]">Voltar ao mapa <span aria-hidden="true">↗</span></Link></div></section>
    </div>
  );
}
