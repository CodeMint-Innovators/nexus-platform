import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { validateApiKey, logUsage } from '@/lib/apiAuth'
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
export async function POST(req: NextRequest) {
  const start = Date.now()
  const auth = await validateApiKey(req.headers.get('Authorization'))
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  if (!body.text) return NextResponse.json({ error: '`text` is required' }, { status: 400 })
  const style = body.style || 'concise'
  const length = body.length || 'short'
  const systemPrompt = `You are a summarization engine. Style: ${style}. Length: ${length}. Respond ONLY with JSON: {"summary": "...", "key_points": ["..."], "word_count": N}`
  const msg = await anthropic.messages.create({ model: 'claude-haiku-4-5-20251001', max_tokens: 512, system: systemPrompt, messages: [{ role: 'user', content: `Summarize:\n\n${body.text}` }] })
  const latency = Date.now() - start
  const tokens = (msg.usage.input_tokens || 0) + (msg.usage.output_tokens || 0)
  const cost = tokens * 0.00000025
  await logUsage({ organizationId: auth.organizationId!, apiKeyId: auth.keyId!, endpoint: 'reason', tokensUsed: tokens, latencyMs: latency, status: 'success', costUsd: cost })
  const raw = msg.content[0].type === 'text' ? msg.content[0].text : '{}'
  try { return NextResponse.json({ id: `sum_${Date.now().toString(36)}`, latency_ms: latency, tokens_used: tokens, cost_usd: cost.toFixed(6), ...JSON.parse(raw) }) }
  catch { return NextResponse.json({ id: `sum_${Date.now().toString(36)}`, summary: raw, key_points: [], word_count: raw.split(' ').length, latency_ms: latency }) }
}
