import { NextResponse } from 'next/server'
import supabaseClient from '../../../lib/supabase'

type BuggyRow = {
  id: string
  plate: string
  make_model: string | null
  photo_url: string | null
  status: string | null
  last_checkin: string | null
  created_at: string | null
}

type BuggyDTO = {
  id: string
  plate: string
  make_model: string
  photo_url: string | null
  status: string
  last_checkin: string | null
}

function normalizeStatus(status: string | null | undefined) {
  if (!status) return 'Inativo'
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
}

function toDTO(row: BuggyRow): BuggyDTO {
  return {
    id: row.id,
    plate: row.plate,
    make_model: row.make_model ?? '',
    photo_url: row.photo_url,
    status: normalizeStatus(row.status),
    last_checkin: row.last_checkin ?? row.created_at ?? null,
  }
}

function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message
  return 'Unknown error'
}

export async function GET() {
  try {
    const { data, error } = await supabaseClient
      .from('buggies')
      .select('id,plate,make_model,photo_url,status,last_checkin,created_at')
      .order('created_at', { ascending: false })

    if (error) throw error

    const mapped = ((data as BuggyRow[] | null) ?? []).map(toDTO)
    return NextResponse.json({ data: mapped })
  } catch (error: unknown) {
    console.error('error fetching buggies', error)
    return NextResponse.json({ data: [], error: errorMessage(error) }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<BuggyDTO> | null
    const plate = body?.plate?.trim()
    const makeModel = body?.make_model?.trim() ?? ''
    const photoUrl = body?.photo_url ?? null
    const status = normalizeStatus(body?.status)

    if (!plate) {
      return NextResponse.json({ error: 'plate is required' }, { status: 400 })
    }

    const { data, error } = await supabaseClient
      .from('buggies')
      .insert({
        plate,
        make_model: makeModel,
        photo_url: photoUrl,
        status,
      })
      .select('id,plate,make_model,photo_url,status,last_checkin,created_at')
      .single()

    if (error) throw error

    return NextResponse.json({ data: toDTO(data as BuggyRow) }, { status: 201 })
  } catch (error: unknown) {
    console.error('error inserting buggy', error)
    return NextResponse.json({ error: errorMessage(error) }, { status: 500 })
  }
}
