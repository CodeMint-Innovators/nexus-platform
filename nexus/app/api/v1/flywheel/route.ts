import { NextRequest, NextResponse } from 'next/server'
import { validateApiKey } from '@/lib/apiAuth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const auth = await validateApiKey(req.headers.get('Authorization'))
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 })

  const [runsRes, memoriesRes, eventsRes] = await Promise.all([
    supabaseAdmin.from('agent_runs').select('id,agent_id,tokens_used,memory_updates,created_at').eq('organization_id', auth.organizationId!).order('created_at', { ascending: false }).limit(20),
    supabaseAdmin.from('memories').select('id,namespace,created_at', { count: 'exact' }).eq('organization_id', auth.organizationId!),
    supabaseAdmin.from('flywheel_events').select('*', { count: 'exact' }).eq('organization_id', auth.organizationId!)
  ])

  return NextResponse.json({
    flywheel: {
      agent_runs: runsRes.data?.length || 0,
      memory_nodes: memoriesRes.count || 0,
      flywheel_events: eventsRes.count || 0,
      recent_runs: runsRes.data || [],
      data_moat_strength: Math.min(100, ((memoriesRes.count || 0) / 10)).toFixed(1) + '%'
    }
  })
}
