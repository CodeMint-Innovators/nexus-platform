import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { validateApiKey, logUsage } from '@/lib/apiAuth'
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
export async function POST(req: NextRequest) {
  const start = Date.now()
  const auth = await validateApiKey(req.headers.get('Authorization'))
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  if (!body.text || !body.labels) return NextResponse.json({ error: '`text` and `labels` (array) are required' }, { status: 400 })
  const prompt = `Classify the following text into exactly one of these categories: ${body.labels.join(', ')}\n\nText: "${body.text}"\n\nRespond with ONLY a JSON object: {"label": "<chosen_label>", "confidence": <0.0-1.0>, "reasoning": "<one sentence>"}`
  const msg = await anthropic.messages.create({ model: 'claude-haiku-4-5-20251001', max_tokens: 256, messages: [{ role: 'user', content: prompt }] })
  const latency = Date.now() - start
  const tokens = (msg.usage.input_tokens || 0) + (msg.usage.output_tokens || 0)
  const cost = tokens * 0.00000025
  await logUsage({ organizationId: auth.organizationId!, apiKeyId: auth.keyId!, endpoint: 'reason', tokensUsed: tokens, latencyMs: latency, status: 'success', costUsd: cost })
  const raw = msg.content[0].type === 'text' ? msg.content[0].text : '{}'
  try {
    const result = JSON.parse(raw)
    return NextResponse.json({ id: `cls_${Date.now().toString(36)}`, latency_ms: latency, tokens_used: tokens, cost_usd: cost.toFixed(6), ...result })
  } catch { return NextResponse.json({ id: `cls_${Date.now().toString(36)}`, label: body.labels[0], confidence: 0.5, reasoning: raw, latency_ms: latency }) }
}
