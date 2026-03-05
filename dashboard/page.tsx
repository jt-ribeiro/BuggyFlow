"use client"

import React, { useEffect, useState } from 'react'
import AddBuggyModal from '../../components/AddBuggyModal'
import BackButton from '../../components/BackButton'
import BottomNav from '../../components/BottomNav'

type Buggy = {
  id: string
  status: string
  last_checkin?: string | null
}

export default function DashboardPage() {
  const [activeCount, setActiveCount] = useState<number | null>(null)
  const [checkinsToday, setCheckinsToday] = useState<number | null>(null)
  const [maintenanceAlerts, setMaintenanceAlerts] = useState<number | null>(null)
  const [showAdd, setShowAdd] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/buggies')
        if (!res.ok) throw new Error('Failed to fetch')
        const json = (await res.json()) as { data?: Buggy[] }
        const items = json.data ?? []

        const active = items.filter((item) => item.status.toLowerCase() === 'ativo').length
        const today = new Date().toISOString().slice(0, 10)
        const checkinsTodayCount = items.filter((item) => {
          if (!item.last_checkin) return false
          return new Date(item.last_checkin).toISOString().slice(0, 10) === today
        }).length
        const alerts = items.filter((item) => {
          const normalized = item.status.toLowerCase()
          return normalized === 'oficina' || normalized === 'inativo'
        }).length

        setActiveCount(active)
        setCheckinsToday(checkinsTodayCount)
        setMaintenanceAlerts(alerts)
      } catch (error) {
        console.error('Dashboard summary fetch failed', error)
        setActiveCount(0)
        setCheckinsToday(0)
        setMaintenanceAlerts(0)
      }
    }

    load()
  }, [])

  return (
    <main className="min-h-screen bg-neutral-900 p-8 text-neutral-100">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 md:hidden">
          <BackButton />
          <button
            onClick={() => setShowAdd(true)}
            aria-label="Adicionar Buggy"
            className="rounded-full bg-amber-500 p-2 text-black hover:bg-amber-400"
          >
            +
          </button>
        </div>

        <h1 className="mx-auto text-3xl font-semibold md:mx-0">Dashboard</h1>
        <button
          onClick={() => setShowAdd(true)}
          className="hidden rounded-md bg-amber-500 px-4 py-2 font-semibold text-black hover:bg-amber-400 md:inline-block"
        >
          Adicionar Buggy
        </button>
      </header>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-lg bg-gradient-to-br from-neutral-800 to-neutral-700 p-6 shadow-md">
          <div className="text-sm text-neutral-300">Buggies Ativos</div>
          <div className="mt-4 text-4xl font-bold">{activeCount ?? '-'}</div>
        </div>
        <div className="rounded-lg bg-gradient-to-br from-neutral-800 to-neutral-700 p-6 shadow-md">
          <div className="text-sm text-neutral-300">Check-ins Hoje</div>
          <div className="mt-4 text-4xl font-bold">{checkinsToday ?? '-'}</div>
        </div>
        <div className="rounded-lg bg-gradient-to-br from-neutral-800 to-neutral-700 p-6 shadow-md">
          <div className="text-sm text-neutral-300">Alertas de Manutenção</div>
          <div className="mt-4 text-4xl font-bold">{maintenanceAlerts ?? '-'}</div>
        </div>
      </div>

      <BottomNav />

      {showAdd && (
        <AddBuggyModal
          onClose={() => setShowAdd(false)}
          onCreated={() => {
            // Dashboard refreshes data on next visit.
          }}
        />
      )}
    </main>
  )
}
