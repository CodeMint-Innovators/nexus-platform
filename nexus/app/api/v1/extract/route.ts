import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { validateApiKey, logUsage } from '@/lib/apiAuth'
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
export async function POST(req: NextRequest) {
  const start = Date.now()
  const auth = await validateApiKey(req.headers.get('Authorization'))
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  if (!body.text || !body.schema) return NextResponse.json({ error: '`text` and `schema` (object) are required' }, { status: 400 })
  const prompt = `Extract structured data from the text below according to this schema: ${JSON.stringify(body.schema)}\n\nText: "${body.text}"\n\nRespond ONLY with valid JSON matching the schema. Use null for missing fields.`
  const msg = await anthropic.messages.create({ model: 'claude-sonnet-4-20250514', max_tokens: 1024, messages: [{ role: 'user', content: prompt }] })
  const latency = Date.now() - start
  const tokens = (msg.usage.input_tokens || 0) + (msg.usage.output_tokens || 0)
  const cost = tokens * 0.000003
  await logUsage({ organizationId: auth.organizationId!, apiKeyId: auth.keyId!, endpoint: 'reason', tokensUsed: tokens, latencyMs: latency, status: 'success', costUsd: cost })
  const raw = msg.content[0].type === 'text' ? msg.content[0].text : '{}'
  try { return NextResponse.json({ id: `ext_${Date.now().toString(36)}`, latency_ms: latency, tokens_used: tokens, cost_usd: cost.toFixed(6), data: JSON.parse(raw) }) }
  catch { return NextResponse.json({ id: `ext_${Date.now().toString(36)}`, data: {}, raw, latency_ms: latency }) }
}
