import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { validateApiKey, logUsage } from '@/lib/apiAuth'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const start = Date.now()
  const auth = await validateApiKey(req.headers.get('Authorization'))
  
  if (!auth.valid) {
    return NextResponse.json({ error: auth.error }, { status: 401 })
  }

  let body: { query: string; context?: Record<string, unknown>; model?: string; output?: string; system?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!body.query) {
    return NextResponse.json({ error: '`query` is required' }, { status: 400 })
  }

  const systemPrompt = body.system || `You are NEXUS Reason — an advanced AI reasoning engine. 
Analyze the query and provide structured, actionable intelligence.
${body.output === 'structured' ? 'Always respond in valid JSON format with clear reasoning.' : ''}
Be concise, precise, and focused on actionable insights.`

  const userMessage = body.context 
    ? `Query: ${body.query}\n\nContext: ${JSON.stringify(body.context, null, 2)}`
    : body.query

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }]
    })

    const latency = Date.now() - start
    const tokensUsed = (message.usage.input_tokens || 0) + (message.usage.output_tokens || 0)
    const costUsd = tokensUsed * 0.000003

    await logUsage({
      organizationId: auth.organizationId!,
      apiKeyId: auth.keyId!,
      endpoint: 'reason',
      tokensUsed,
      latencyMs: latency,
      status: 'success',
      costUsd,
      metadata: { query: body.query.substring(0, 100) }
    })

    const content = message.content[0].type === 'text' ? message.content[0].text : ''
    let result: unknown = content
    if (body.output === 'structured') {
      try { result = JSON.parse(content) } catch { result = { analysis: content } }
    }

    return NextResponse.json({
      id: `rsn_${Date.now().toString(36)}`,
      status: 'complete',
      latency_ms: latency,
      result,
      tokens_used: tokensUsed,
      cost_usd: costUsd.toFixed(6),
      model: 'nexus-pro'
    })
  } catch (err) {
    const latency = Date.now() - start
    await logUsage({
      organizationId: auth.organizationId!,
      apiKeyId: auth.keyId!,
      endpoint: 'reason',
      tokensUsed: 0,
      latencyMs: latency,
      status: 'error',
      costUsd: 0
    })
    console.error(err)
    return NextResponse.json({ error: 'Reasoning failed', details: String(err) }, { status: 500 })
  }
}
