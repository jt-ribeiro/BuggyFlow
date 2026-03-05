"use client"

import Image from 'next/image'
import React, { useEffect, useMemo, useState } from 'react'
import AddBuggyModal from '../../../components/AddBuggyModal'
import BackButton from '../../../components/BackButton'
import BottomNav from '../../../components/BottomNav'
import UsageStats from '../../../components/UsageStats'

type Buggy = {
  id: string
  plate: string
  make_model: string
  photo_url?: string | null
  status: 'Ativo' | 'Oficina' | 'Inativo'
  last_checkin?: string | null
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900 shadow animate-pulse">
      <div className="h-40 bg-zinc-800" />
      <div className="p-4">
        <div className="mb-3 h-4 w-1/3 rounded bg-zinc-800" />
        <div className="mb-2 h-4 w-2/3 rounded bg-zinc-800" />
        <div className="h-6 w-1/4 rounded bg-zinc-800" />
      </div>
    </div>
  )
}

function formatDate(value?: string | null) {
  if (!value) return '-'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return '-'
  return parsed.toLocaleString()
}

export default function FleetPage() {
  const [buggies, setBuggies] = useState<Buggy[] | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'Ativo' | 'Oficina' | 'Inativo'>('All')
  const [selected, setSelected] = useState<Buggy | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const planLimit = 6

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/buggies')
        if (!res.ok) throw new Error('Failed to fetch /api/buggies')
        const json = (await res.json()) as { data?: Buggy[] }
        setBuggies(json.data ?? [])
      } catch (error) {
        console.error('Failed to fetch /api/buggies', error)
        setBuggies([])
      }
    }

    load()
  }, [])

  const filtered = useMemo(() => {
    if (!buggies) return null
    return buggies.filter((buggy) => {
      if (filter !== 'All' && buggy.status !== filter) return false
      if (query && !buggy.plate.toLowerCase().includes(query.toLowerCase())) return false
      return true
    })
  }, [buggies, filter, query])

  return (
    <main className="min-h-screen bg-zinc-950 p-6 pb-32 text-zinc-100">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 md:hidden">
          <BackButton href="/dashboard" />
          <button
            onClick={() => setShowAdd(true)}
            aria-label="Adicionar Buggy"
            className="rounded-full bg-amber-500 p-2 text-black hover:bg-amber-400"
          >
            +
          </button>
        </div>

        <h2 className="text-2xl font-extrabold tracking-tight">Frota</h2>

        <div className="hidden md:block">
          <button
            onClick={() => setShowAdd(true)}
            className="rounded-md bg-amber-500 px-4 py-2 font-semibold text-black hover:bg-amber-400"
          >
            Adicionar Buggy
          </button>
        </div>
      </header>

      <UsageStats used={buggies?.length ?? 0} limit={planLimit} />

      <section className="mb-6 grid grid-cols-1 items-center gap-4 md:grid-cols-3">
        <div className="flex gap-3 md:col-span-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Pesquisar por matrícula"
            className="flex-1 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <div className="hidden gap-2 md:flex">
            {(['All', 'Ativo', 'Oficina', 'Inativo'] as const).map((value) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`rounded-md px-3 py-2 text-sm ${
                  filter === value
                    ? value === 'All'
                      ? 'bg-zinc-800 text-white'
                      : 'bg-amber-500 text-black'
                    : 'text-zinc-300'
                }`}
              >
                {value === 'All' ? 'Todos' : value}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end md:hidden">
          <div className="flex gap-2">
            {(['All', 'Ativo', 'Oficina', 'Inativo'] as const).map((value) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`rounded-md px-3 py-2 text-sm ${
                  filter === value
                    ? value === 'All'
                      ? 'bg-zinc-800 text-white'
                      : 'bg-amber-500 text-black'
                    : 'text-zinc-300'
                }`}
              >
                {value === 'All' ? 'Todos' : value}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        {filtered === null ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center text-zinc-400">
            <h3 className="mb-2 text-xl font-semibold text-zinc-100">
              Ainda não tens buggies na tua garagem.
            </h3>
            <p className="max-w-md">
              Adiciona o primeiro com o botão <span className="font-semibold text-amber-400">Adicionar Buggy</span>.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((buggy) => (
              <article
                key={buggy.id}
                onClick={() => setSelected(buggy)}
                className="cursor-pointer overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900 shadow-lg transition hover:scale-[1.01]"
              >
                <div className="relative h-44 w-full bg-zinc-800">
                  {buggy.photo_url ? (
                    <Image
                      src={buggy.photo_url}
                      alt={buggy.make_model}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-44 items-center justify-center text-zinc-400">Sem imagem</div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs text-zinc-400">{buggy.plate}</div>
                      <div className="mt-1 text-lg font-extrabold leading-tight">{buggy.make_model}</div>
                    </div>

                    <div className="text-right">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
                          buggy.status === 'Ativo'
                            ? 'bg-emerald-400 text-black'
                            : buggy.status === 'Oficina'
                              ? 'bg-amber-500 text-black'
                              : 'bg-zinc-500 text-white'
                        }`}
                      >
                        {buggy.status}
                      </span>
                      <div className="mt-2 text-xs text-zinc-400">Último check-in</div>
                      <div className="text-sm">{formatDate(buggy.last_checkin)}</div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <BottomNav />

      {showAdd && (
        <AddBuggyModal
          onClose={() => setShowAdd(false)}
          onCreated={(item) => {
            setBuggies((previous) => (previous ? [item, ...previous] : [item]))
          }}
        />
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1" onClick={() => setSelected(null)} />
          <aside className="w-full max-w-md overflow-auto border-l border-zinc-800 bg-zinc-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-zinc-400">{selected.plate}</div>
                <h3 className="text-xl font-extrabold">{selected.make_model}</h3>
              </div>
              <button onClick={() => setSelected(null)} className="text-zinc-400">
                Fechar
              </button>
            </div>

            <div className="mb-6">
              <div className="mb-3 h-44 w-full overflow-hidden rounded bg-zinc-800">
                {selected.photo_url && (
                  <Image
                    src={selected.photo_url}
                    alt={selected.make_model}
                    width={704}
                    height={176}
                    className="h-44 w-full object-cover"
                  />
                )}
              </div>
              <div className="text-sm text-zinc-300">
                Status:{' '}
                <span
                  className={`font-semibold ${
                    selected.status === 'Ativo'
                      ? 'text-emerald-400'
                      : selected.status === 'Oficina'
                        ? 'text-amber-400'
                        : 'text-zinc-300'
                  }`}
                >
                  {selected.status}
                </span>
              </div>
              <div className="text-sm text-zinc-300">
                Último check-in: <span className="font-medium">{formatDate(selected.last_checkin)}</span>
              </div>
            </div>

            <div>
              <h4 className="mb-3 font-semibold">Histórico de Manutenção</h4>
              <ul className="space-y-3 text-sm text-zinc-300">
                <li className="rounded bg-zinc-800 p-3">2026-02-10 - Troca de óleo e revisão de travões</li>
                <li className="rounded bg-zinc-800 p-3">2025-12-01 - Substituição de pneus</li>
                <li className="rounded bg-zinc-800 p-3">2025-06-18 - Atualização do filtro de ar</li>
              </ul>
            </div>
          </aside>
        </div>
      )}
    </main>
  )
}
