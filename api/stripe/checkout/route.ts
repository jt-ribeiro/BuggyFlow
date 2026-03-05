import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

export const runtime = 'nodejs'

type CheckoutBody = {
  priceId?: string
  empresaId?: string
}

function toStringOrNull(value: unknown) {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

export async function POST(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY || ''

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json({ error: 'Supabase environment is not configured.' }, { status: 500 })
    }
    if (!stripeSecretKey) {
      return NextResponse.json({ error: 'Stripe secret key is not configured.' }, { status: 500 })
    }

    const body = (await request.json()) as CheckoutBody
    const priceId = toStringOrNull(body.priceId)
    if (!priceId) {
      return NextResponse.json({ error: 'priceId is required.' }, { status: 400 })
    }

    const cookieStore = await cookies()
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set() {
          // Not needed in this route.
        },
        remove() {
          // Not needed in this route.
        },
      },
    })

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
    }

    const empresaId =
      toStringOrNull(body.empresaId) ||
      toStringOrNull(user.user_metadata?.empresa_id) ||
      toStringOrNull(user.user_metadata?.company_id) ||
      toStringOrNull(user.app_metadata?.empresa_id) ||
      toStringOrNull(user.app_metadata?.company_id)

    if (!empresaId) {
      return NextResponse.json(
        { error: 'empresa_id is required (body.empresaId or Supabase user metadata).' },
        { status: 400 }
      )
    }

    const stripe = new Stripe(stripeSecretKey)
    const origin = request.nextUrl.origin

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/dashboard?checkout=success`,
      cancel_url: `${origin}/?checkout=cancelled`,
      metadata: {
        user_id: user.id,
        empresa_id: empresaId,
      },
      customer_email: user.email || undefined,
    })

    return NextResponse.json({ sessionId: session.id, url: session.url }, { status: 200 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unexpected checkout error.'
    console.error('Stripe checkout error:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
