import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { validateApiKey, logUsage } from '@/lib/apiAuth'
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
export async function POST(req: NextRequest) {
  const start = Date.now()
  const auth = await validateApiKey(req.headers.get('Authorization'))
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  if (!body.prompt) return NextResponse.json({ error: '`prompt` is required' }, { status: 400 })
  const tone = body.tone || 'professional'
  const type = body.type || 'text'
  const system = body.system || `You are a ${tone} content generation engine. Generate ${type} content. Be creative, high-quality, and on-brand.`
  const msg = await anthropic.messages.create({ model: 'claude-sonnet-4-20250514', max_tokens: body.max_tokens || 1024, system, messages: [{ role: 'user', content: body.prompt }] })
  const latency = Date.now() - start
  const tokens = (msg.usage.input_tokens || 0) + (msg.usage.output_tokens || 0)
  const cost = tokens * 0.000003
  await logUsage({ organizationId: auth.organizationId!, apiKeyId: auth.keyId!, endpoint: 'reason', tokensUsed: tokens, latencyMs: latency, status: 'success', costUsd: cost })
  const content = msg.content[0].type === 'text' ? msg.content[0].text : ''
  return NextResponse.json({ id: `gen_${Date.now().toString(36)}`, content, type, tone, latency_ms: latency, tokens_used: tokens, cost_usd: cost.toFixed(6), finish_reason: msg.stop_reason })
}
