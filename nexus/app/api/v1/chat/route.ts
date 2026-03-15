import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { validateApiKey, logUsage } from '@/lib/apiAuth'
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const start = Date.now()
  const auth = await validateApiKey(req.headers.get('Authorization'))
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  if (!body.messages || !Array.isArray(body.messages)) return NextResponse.json({ error: '`messages` array is required' }, { status: 400 })

  const msg = await anthropic.messages.create({
    model: body.model === 'fast' ? 'claude-haiku-4-5-20251001' : 'claude-sonnet-4-20250514',
    max_tokens: body.max_tokens || 1024,
    system: body.system || 'You are a helpful AI assistant powered by NEXUS.',
    messages: body.messages
  })

  const latency = Date.now() - start
  const tokens = (msg.usage.input_tokens || 0) + (msg.usage.output_tokens || 0)
  const cost = tokens * (body.model === 'fast' ? 0.00000025 : 0.000003)
  await logUsage({ organizationId: auth.organizationId!, apiKeyId: auth.keyId!, endpoint: 'reason', tokensUsed: tokens, latencyMs: latency, status: 'success', costUsd: cost })

  return NextResponse.json({
    id: `chat_${Date.now().toString(36)}`,
    message: { role: 'assistant', content: msg.content[0].type === 'text' ? msg.content[0].text : '' },
    latency_ms: latency, tokens_used: tokens, cost_usd: cost.toFixed(6),
    finish_reason: msg.stop_reason
  })
}
