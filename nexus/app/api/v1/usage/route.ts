import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { createClient } from '@supabase/supabase-js'

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const supabaseClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { global: { headers: { Authorization: authHeader } } })
  const { data: { user } } = await supabaseClient.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { data: org } = await supabaseAdmin.from('organizations').select('id,plan,api_call_limit').eq('owner_id', user.id).single()
  if (!org) return NextResponse.json({ total_calls: 0, total_tokens: 0, total_cost_usd: '0.0000', by_endpoint: {}, by_day: {}, recent: [] })
  const { searchParams } = new URL(req.url)
  const days = parseInt(searchParams.get('days') || '30')
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
  const { data: logs } = await supabaseAdmin.from('usage_logs').select('*').eq('organization_id', org.id).gte('created_at', since).order('created_at', { ascending: false }).limit(1000)
  const totalCalls = logs?.length || 0
  const totalTokens = logs?.reduce((s, l) => s + (l.tokens_used || 0), 0) || 0
  const totalCost = logs?.reduce((s, l) => s + (parseFloat(l.cost_usd) || 0), 0) || 0
  const byEndpoint = (logs || []).reduce((a: Record<string, number>, l) => { a[l.endpoint] = (a[l.endpoint] || 0) + 1; return a }, {})
  const byDay = (logs || []).reduce((a: Record<string, number>, l) => { const d = l.created_at.substring(0, 10); a[d] = (a[d] || 0) + 1; return a }, {})
  return NextResponse.json({ total_calls: totalCalls, total_tokens: totalTokens, total_cost_usd: totalCost.toFixed(4), by_endpoint: byEndpoint, by_day: byDay, recent: logs?.slice(0, 50) || [], org })
}
