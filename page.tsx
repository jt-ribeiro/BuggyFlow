import Link from 'next/link'
import PricingTable from '../components/PricingTable'

const features = [
  {
    title: 'Check-in Digital',
    description: 'Regista entradas e saídas em segundos, com histórico pronto para auditoria.',
  },
  {
    title: 'Gestão de Frota',
    description: 'Estado, fotos e dados de cada buggy num único painel operacional.',
  },
  {
    title: 'Cloud',
    description: 'Toda a operação sincronizada em tempo real, sem folhas de cálculo.',
  },
]

export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#2a1a02,transparent_55%),linear-gradient(180deg,#0f0f10,#090909)] text-zinc-100">
      <div className="mx-auto max-w-6xl px-6 py-8 md:px-10">
        <header className="mb-16 flex items-center justify-between rounded-2xl border border-amber-500/20 bg-zinc-900/70 p-4 backdrop-blur">
          <div className="text-lg font-black tracking-[0.16em] text-amber-400">BUGGYFLOW</div>
          <Link
            href="/dashboard"
            className="rounded-lg border border-amber-400 bg-amber-500 px-4 py-2 text-sm font-bold text-black transition hover:bg-amber-400"
          >
            Login
          </Link>
        </header>

        <section className="mb-16 grid gap-10 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div>
            <p className="mb-4 inline-block rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
              Adventure Dark Mode
            </p>
            <h1 className="mb-6 text-4xl font-black leading-tight md:text-6xl">
              A plataforma para gerir a tua operação de buggies sem atrito.
            </h1>
            <p className="max-w-xl text-zinc-300">
              Equipas, frota e check-ins num fluxo único. Menos tarefas manuais, mais controlo operacional.
            </p>
            <div className="mt-8 flex gap-3">
              <Link
                href="/dashboard"
                className="rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-black transition hover:bg-amber-400"
              >
                Entrar no Dashboard
              </Link>
              <a
                href="#precos"
                className="rounded-lg border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-200 transition hover:border-amber-400 hover:text-amber-300"
              >
                Ver Preços
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 shadow-[0_0_80px_-40px_rgba(251,191,36,0.45)]">
            <div className="mb-3 text-sm text-zinc-400">Estado da frota</div>
            <div className="mb-6 text-4xl font-black text-amber-400">32 Online</div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between rounded-lg bg-zinc-800 p-3">
                <span>Ativos</span>
                <span className="font-semibold text-emerald-400">24</span>
              </div>
              <div className="flex justify-between rounded-lg bg-zinc-800 p-3">
                <span>Oficina</span>
                <span className="font-semibold text-amber-400">6</span>
              </div>
              <div className="flex justify-between rounded-lg bg-zinc-800 p-3">
                <span>Inativos</span>
                <span className="font-semibold text-zinc-300">2</span>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="mb-6 text-2xl font-black">Funcionalidades</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <article key={feature.title} className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
                <h3 className="mb-2 text-lg font-bold text-amber-300">{feature.title}</h3>
                <p className="text-sm text-zinc-300">{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="precos" className="pb-12">
          <h2 className="mb-6 text-2xl font-black">Tabela de Preços</h2>
          <PricingTable />
        </section>
      </div>
    </main>
  )
}
