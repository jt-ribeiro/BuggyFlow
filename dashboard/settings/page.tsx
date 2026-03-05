"use client"

import Image from 'next/image'
import React, { FormEvent, useEffect, useMemo, useState } from 'react'
import BackButton from '../../../components/BackButton'
import BottomNav from '../../../components/BottomNav'

type Buggy = { id: string }

const COMPANY_NAME_KEY = 'buggyflow.company_name'
const COMPANY_LOGO_KEY = 'buggyflow.company_logo_url'

export default function SettingsPage() {
  const [companyName, setCompanyName] = useState('BuggyFlow')
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [usedSlots, setUsedSlots] = useState(0)

  const currentPlan = {
    name: 'Starter',
    maxSlots: 6,
    price: '29€',
  }

  const remainingSlots = useMemo(
    () => Math.max(currentPlan.maxSlots - usedSlots, 0),
    [currentPlan.maxSlots, usedSlots]
  )

  useEffect(() => {
    const cachedName = localStorage.getItem(COMPANY_NAME_KEY)
    const cachedLogo = localStorage.getItem(COMPANY_LOGO_KEY)
    if (cachedName) setCompanyName(cachedName)
    if (cachedLogo) setLogoUrl(cachedLogo)
  }, [])

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview(null)
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => setLogoPreview((event.target?.result as string) || null)
    reader.readAsDataURL(logoFile)
  }, [logoFile])

  useEffect(() => {
    async function loadBuggies() {
      try {
        const res = await fetch('/api/buggies')
        if (!res.ok) throw new Error('Falha ao carregar buggies')
        const json = (await res.json()) as { data?: Buggy[] }
        setUsedSlots((json.data ?? []).length)
      } catch (loadError) {
        console.error('Falha ao carregar buggies para subscrição', loadError)
        setUsedSlots(0)
      }
    }

    loadBuggies()
  }, [])

  async function handleSave(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    setError(null)

    try {
      let uploadedLogoUrl = logoUrl
      if (logoFile) {
        const formData = new FormData()
        formData.append('file', logoFile)
        formData.append('bucket', 'company-assets')

        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
        const uploadJson = (await uploadRes.json()) as { error?: string; url?: string }
        if (!uploadRes.ok || !uploadJson.url) {
          throw new Error(uploadJson.error || 'Falha no upload do logo')
        }
        uploadedLogoUrl = uploadJson.url
      }

      localStorage.setItem(COMPANY_NAME_KEY, companyName.trim() || 'BuggyFlow')
      if (uploadedLogoUrl) localStorage.setItem(COMPANY_LOGO_KEY, uploadedLogoUrl)

      setLogoUrl(uploadedLogoUrl)
      setLogoFile(null)
      setMessage('Definições guardadas com sucesso.')
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : 'Erro ao guardar definições')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 p-6 pb-32 text-zinc-100">
      <header className="mb-8 flex items-center gap-3">
        <BackButton href="/dashboard" />
        <h1 className="text-2xl font-extrabold">Definições</h1>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
          <h2 className="mb-4 text-lg font-bold text-amber-300">Empresa</h2>
          <form className="space-y-4" onSubmit={handleSave}>
            <label className="block">
              <span className="mb-1 block text-sm text-zinc-300">Nome da empresa</span>
              <input
                type="text"
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
                className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm outline-none focus:border-amber-500"
                placeholder="BuggyFlow Adventures"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm text-zinc-300">Logo (Supabase Storage)</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) setLogoFile(file)
                }}
                className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm"
              />
            </label>

            {(logoPreview || logoUrl) && (
              <div className="rounded-md border border-zinc-800 bg-zinc-950 p-3">
                <div className="mb-2 text-xs text-zinc-400">Pré-visualização</div>
                <Image
                  src={logoPreview || logoUrl || ''}
                  alt="Logo da empresa"
                  width={80}
                  height={80}
                  unoptimized
                  className="h-20 w-20 rounded object-cover"
                />
              </div>
            )}

            {message && <p className="text-sm text-emerald-400">{message}</p>}
            {error && <p className="text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-amber-500 px-4 py-2 text-sm font-bold text-black hover:bg-amber-400 disabled:opacity-60"
            >
              {saving ? 'A guardar...' : 'Guardar alterações'}
            </button>
          </form>
        </section>

        <aside className="rounded-xl border border-amber-500/30 bg-gradient-to-b from-zinc-900 to-zinc-950 p-6">
          <h2 className="mb-3 text-lg font-bold text-amber-300">Subscrição</h2>
          <div className="mb-4 rounded-lg border border-zinc-800 bg-zinc-900 p-4">
            <div className="text-sm text-zinc-400">Plano atual</div>
            <div className="mt-1 text-xl font-black">{currentPlan.name}</div>
            <div className="text-amber-400">{currentPlan.price}/mês</div>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
            <div className="text-sm text-zinc-400">Slots disponíveis</div>
            <div className="mt-1 text-2xl font-black text-amber-300">
              {remainingSlots}/{currentPlan.maxSlots}
            </div>
            <p className="mt-2 text-xs text-zinc-400">{usedSlots} buggies registados no total.</p>
          </div>
        </aside>
      </div>

      <BottomNav />
    </main>
  )
}
