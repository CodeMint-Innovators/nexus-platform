import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { validateApiKey, logUsage } from '@/lib/apiAuth'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const NEXUS_TOOLS: Anthropic.Tool[] = [
  {
    name: "send_email",
    description: "Send an email to a recipient",
    input_schema: { type: "object" as const, properties: { to: { type: "string" }, subject: { type: "string" }, body: { type: "string" } }, required: ["to", "subject", "body"] }
  },
  {
    name: "create_task",
    description: "Create a task or ticket in a project management system",
    input_schema: { type: "object" as const, properties: { title: { type: "string" }, description: { type: "string" }, priority: { type: "string", enum: ["low", "medium", "high"] }, assignee: { type: "string" } }, required: ["title"] }
  },
  {
    name: "update_crm",
    description: "Update a customer record in the CRM",
    input_schema: { type: "object" as const, properties: { customer_id: { type: "string" }, fields: { type: "object" } }, required: ["customer_id", "fields"] }
  },
  {
    name: "schedule_event",
    description: "Schedule a calendar event or meeting",
    input_schema: { type: "object" as const, properties: { title: { type: "string" }, datetime: { type: "string" }, attendees: { type: "array", items: { type: "string" } }, duration_minutes: { type: "number" } }, required: ["title", "datetime"] }
  },
  {
    name: "query_database",
    description: "Execute a read-only query against connected database",
    input_schema: { type: "object" as const, properties: { query: { type: "string" }, params: { type: "array" } }, required: ["query"] }
  },
  {
    name: "trigger_webhook",
    description: "Send a POST request to a webhook URL",
    input_schema: { type: "object" as const, properties: { url: { type: "string" }, payload: { type: "object" } }, required: ["url"] }
  }
]

export async function POST(req: NextRequest) {
  const start = Date.now()
  const auth = await validateApiKey(req.headers.get('Authorization'))
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 })

  let body: { intent: string; params?: Record<string, unknown>; tools?: string[]; confirm_before?: boolean; context?: string }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }
  if (!body.intent) return NextResponse.json({ error: '`intent` is required' }, { status: 400 })

  const requestedTools = body.tools 
    ? NEXUS_TOOLS.filter(t => body.tools!.includes(t.name))
    : NEXUS_TOOLS

  const systemPrompt = `You are NEXUS Act — an autonomous AI agent that executes real-world actions.
Given an intent, determine which tools to call and in what order to accomplish the goal.
${body.context ? `Context: ${body.context}` : ''}
Be decisive and take the minimum required actions to fulfill the intent.`

  const userMessage = `Intent: ${body.intent}\nParams: ${JSON.stringify(body.params || {})}`

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      tools: requestedTools,
      messages: [{ role: 'user', content: userMessage }]
    })

    const latency = Date.now() - start
    const tokensUsed = (message.usage.input_tokens || 0) + (message.usage.output_tokens || 0)
    const costUsd = tokensUsed * 0.000003

    const actionsPlanned = message.content
      .filter(b => b.type === 'tool_use')
      .map(b => {
        if (b.type === 'tool_use') {
          return { tool: b.name, action: body.intent, input: b.input, ok: true, simulated: true }
        }
        return null
      }).filter(Boolean)

    const textResponse = message.content.find(b => b.type === 'text')
    
    await logUsage({
      organizationId: auth.organizationId!,
      apiKeyId: auth.keyId!,
      endpoint: 'act',
      tokensUsed,
      latencyMs: latency,
      status: 'success',
      costUsd,
      metadata: { intent: body.intent, actions_count: actionsPlanned.length }
    })

    return NextResponse.json({
      id: `act_${Date.now().toString(36)}`,
      status: body.confirm_before ? 'pending_confirmation' : 'completed',
      intent: body.intent,
      actions_taken: actionsPlanned,
      summary: textResponse && textResponse.type === 'text' ? textResponse.text : `Executed ${actionsPlanned.length} actions for: ${body.intent}`,
      total_duration_ms: latency,
      tokens_used: tokensUsed,
      cost_usd: costUsd.toFixed(6),
      human_review_required: body.confirm_before || false
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Action execution failed', details: String(err) }, { status: 500 })
  }
}
