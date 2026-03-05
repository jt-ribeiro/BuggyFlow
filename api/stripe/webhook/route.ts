import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

export const runtime = 'nodejs'

type PlanConfig = {
  plano: 'arranque' | 'aventura' | 'pro'
  limite_buggies: number
}

function safeString(value: unknown) {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function findPlanByPriceId(priceId: string): PlanConfig | null {
  const arranqueIds = [
    process.env.STRIPE_PRICE_ARRANQUE,
    process.env.NEXT_PUBLIC_STRIPE_PRICE_ARRANQUE,
    process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER,
  ]
  const aventuraIds = [
    process.env.STRIPE_PRICE_AVENTURA,
    process.env.NEXT_PUBLIC_STRIPE_PRICE_AVENTURA,
    process.env.NEXT_PUBLIC_STRIPE_PRICE_MID,
  ]
  const proIds = [
    process.env.STRIPE_PRICE_PRO,
    process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO,
    process.env.NEXT_PUBLIC_STRIPE_PRICE_SCALE,
    process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_MAX,
  ]

  if (arranqueIds.includes(priceId)) return { plano: 'arranque', limite_buggies: 6 }
  if (aventuraIds.includes(priceId)) return { plano: 'aventura', limite_buggies: 12 }
  if (proIds.includes(priceId)) return { plano: 'pro', limite_buggies: 999 }
  return null
}

async function handleCheckoutSessionCompleted(
  stripe: Stripe,
  supabaseUrl: string,
  serviceKey: string,
  session: Stripe.Checkout.Session
) {
  const empresaId = safeString(session.metadata?.empresa_id)
  const userId = safeString(session.metadata?.user_id)

  const subscriptionId = safeString(
    typeof session.subscription === 'string' ? session.subscription : session.subscription?.id
  )
  const customerId = safeString(
    typeof session.customer === 'string' ? session.customer : session.customer?.id
  )

  if (!empresaId || !userId) {
    throw new Error('Missing metadata in checkout.session.completed (empresa_id/user_id).')
  }
  if (!subscriptionId || !customerId) {
    throw new Error('Missing subscription/customer id in checkout.session.completed.')
  }

  const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
    expand: ['items.data.price'],
  })
  const priceId = safeString(subscription.items.data[0]?.price?.id)
  if (!priceId) {
    throw new Error('Could not resolve priceId from subscription.')
  }

  const planConfig = findPlanByPriceId(priceId)
  if (!planConfig) {
    throw new Error(`Unmapped Stripe price id: ${priceId}`)
  }

  const supabase = createClient(supabaseUrl, serviceKey)
  const { error } = await supabase
    .from('empresas')
    .update({
      plano: planConfig.plano,
      limite_buggies: planConfig.limite_buggies,
      status_pagamento: 'ativo',
      stripe_subscription_id: subscriptionId,
      stripe_customer_id: customerId,
    })
    .eq('id', empresaId)

  if (error) {
    throw new Error(`Failed to update empresas: ${error.message}`)
  }
}

export async function POST(request: NextRequest) {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY || ''
  const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET || ''
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || ''

  try {
    if (!stripeSecretKey || !stripeWebhookSecret || !supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing STRIPE/SUPABASE environment variables for webhook processing.')
    }

    const signature = request.headers.get('stripe-signature')
    if (!signature) {
      throw new Error('Missing stripe-signature header.')
    }

    const payload = await request.text()
    const stripe = new Stripe(stripeSecretKey)
    const event = stripe.webhooks.constructEvent(payload, signature, stripeWebhookSecret)

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      await handleCheckoutSessionCompleted(stripe, supabaseUrl, supabaseServiceKey, session)
    }
  } catch (error) {
    console.error('Stripe webhook processing error:', error)
  }

  // Always return 200 to prevent endless retries on internal processing failures.
  return NextResponse.json({ received: true }, { status: 200 })
}
