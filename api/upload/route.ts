import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const serviceKey = process.env.SUPABASE_SERVICE_KEY || ''
const defaultBucket = process.env.SUPABASE_STORAGE_BUCKET || 'buggy-photos'
const allowedBuckets = new Set(['buggy-photos', 'company-assets'])

function detectExtension(file: File) {
  const fromMime = file.type?.split('/')[1]
  if (fromMime) return fromMime.replace('jpeg', 'jpg')

  const fromName = file.name?.split('.').pop()
  if (fromName) return fromName.toLowerCase()

  return 'jpg'
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message
  return 'Unexpected upload error.'
}

export async function POST(request: NextRequest) {
  try {
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: 'Upload service misconfigured: missing Supabase URL or service key.' },
        { status: 500 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file')
    const requestedBucket = formData.get('bucket')
    const bucketName =
      typeof requestedBucket === 'string' && allowedBuckets.has(requestedBucket)
        ? requestedBucket
        : defaultBucket

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'No valid file provided.' }, { status: 400 })
    }

    const supabaseClient = createClient(supabaseUrl, serviceKey)
    const extension = detectExtension(file)
    const filename = `${Date.now()}-${crypto.randomUUID()}.${extension}`
    const bytes = await file.arrayBuffer()

    const { error: uploadError } = await supabaseClient.storage
      .from(bucketName)
      .upload(filename, new Uint8Array(bytes), {
        contentType: file.type || 'application/octet-stream',
        upsert: false,
      })

    if (uploadError) {
      return NextResponse.json(
        { error: `Upload failed: ${uploadError.message}` },
        { status: 500 }
      )
    }

    const {
      data: { publicUrl },
    } = supabaseClient.storage.from(bucketName).getPublicUrl(filename)

    if (!publicUrl) {
      return NextResponse.json(
        { error: 'Upload succeeded but public URL could not be generated.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ url: publicUrl }, { status: 201 })
  } catch (error: unknown) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 })
  }
}
