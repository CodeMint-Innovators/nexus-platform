import { NextRequest, NextResponse } from 'next/server'
import { validateApiKey, logUsage } from '@/lib/apiAuth'
import { supabaseAdmin } from '@/lib/supabase'
import { runAgent } from '@/lib/orchestrator'

export async function POST(req: NextRequest) {
  const start = Date.now()
  const auth = await validateApiKey(req.headers.get('Authorization'))
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  if (!body.agent_id || !body.input) return NextResponse.json({ error: '`agent_id` and `input` are required' }, { status: 400 })

  // Load agent config from DB
  const { data: agent } = await supabaseAdmin.from('agent_definitions')
    .select('*').eq('id', body.agent_id).eq('organization_id', auth.organizationId!).single()

  if (!agent) return NextResponse.json({ error: 'Agent not found' }, { status: 404 })

  try {
    const result = await runAgent(auth.organizationId!, {
      id: agent.id, name: agent.name, role: agent.role,
      tools: agent.tools || [], systemPrompt: agent.system_prompt,
      memoryNamespace: agent.memory_namespace || 'default',
      maxSteps: agent.max_steps || 5
    }, body.input, body.context)

    await logUsage({ organizationId: auth.organizationId!, apiKeyId: auth.keyId!, endpoint: 'act', tokensUsed: result.tokensUsed, latencyMs: result.durationMs, status: 'success', costUsd: result.costUsd })

    return NextResponse.json({ success: true, run_id: result.runId, agent: agent.name, output: result.finalOutput, steps: result.steps, tokens_used: result.tokensUsed, cost_usd: result.costUsd.toFixed(6), memory_updates: result.memoryUpdates, duration_ms: result.durationMs })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Agent execution failed', details: String(err) }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const auth = await validateApiKey(req.headers.get('Authorization'))
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 })

  const { data: agents } = await supabaseAdmin.from('agent_definitions')
    .select('*').eq('organization_id', auth.organizationId!).eq('is_active', true)
  return NextResponse.json({ agents: agents || [] })
}
