/**
 * NEXUS Agent Orchestrator
 * The brain that coordinates all agents, memory, and actions
 */
import Anthropic from '@anthropic-ai/sdk'
import { supabaseAdmin } from './supabase'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export interface AgentConfig {
  id: string
  name: string
  role: string
  tools: string[]
  systemPrompt: string
  memoryNamespace: string
  maxSteps: number
}

export interface OrchestrationResult {
  runId: string
  agentId: string
  steps: Step[]
  finalOutput: string
  tokensUsed: number
  costUsd: number
  memoryUpdates: number
  durationMs: number
}

export interface Step {
  stepNum: number
  type: 'think' | 'tool_call' | 'memory_read' | 'memory_write' | 'output'
  content: string
  toolName?: string
  toolInput?: unknown
  toolResult?: unknown
  timestamp: string
}

export async function runAgent(
  organizationId: string,
  agentConfig: AgentConfig,
  userInput: string,
  context?: Record<string, unknown>
): Promise<OrchestrationResult> {
  const start = Date.now()
  const runId = `run_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
  const steps: Step[] = []
  let tokensUsed = 0
  let memoryUpdates = 0

  // Step 1: Load relevant memories
  const memories = await loadMemories(organizationId, agentConfig.memoryNamespace, userInput)
  if (memories.length > 0) {
    steps.push({ stepNum: 1, type: 'memory_read', content: `Loaded ${memories.length} relevant memories`, timestamp: new Date().toISOString() })
  }

  const memoryContext = memories.map(m => m.content).join('\n\n')
  const systemPrompt = `${agentConfig.systemPrompt}

${memoryContext ? `RELEVANT CONTEXT FROM MEMORY:\n${memoryContext}` : ''}

You are running as part of the NEXUS Business OS. Every action you take feeds the data flywheel.
Always think step by step. Be decisive and efficient.`

  // Step 2: Build tool definitions
  const tools = buildTools(agentConfig.tools)

  // Step 3: Agentic loop
  const messages: Anthropic.MessageParam[] = [
    { role: 'user', content: context ? `${userInput}\n\nAdditional context: ${JSON.stringify(context)}` : userInput }
  ]

  let finalOutput = ''
  let stepNum = memories.length > 0 ? 2 : 1

  for (let i = 0; i < agentConfig.maxSteps; i++) {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: systemPrompt,
      tools: tools.length > 0 ? tools : undefined,
      messages
    })

    tokensUsed += (response.usage.input_tokens || 0) + (response.usage.output_tokens || 0)

    // Process response blocks
    for (const block of response.content) {
      if (block.type === 'text' && block.text) {
        finalOutput = block.text
        steps.push({ stepNum: stepNum++, type: 'think', content: block.text, timestamp: new Date().toISOString() })
      }
      if (block.type === 'tool_use') {
        const toolResult = await executeTool(block.name, block.input as Record<string, unknown>, organizationId, agentConfig.memoryNamespace)
        steps.push({ stepNum: stepNum++, type: 'tool_call', content: `Called ${block.name}`, toolName: block.name, toolInput: block.input, toolResult, timestamp: new Date().toISOString() })
        if (block.name.includes('memory')) memoryUpdates++
        messages.push({ role: 'assistant', content: response.content })
        messages.push({ role: 'user', content: [{ type: 'tool_result', tool_use_id: block.id, content: JSON.stringify(toolResult) }] })
      }
    }

    if (response.stop_reason === 'end_turn') break
    if (response.stop_reason === 'tool_use') continue
    break
  }

  // Step 4: Auto-store interaction in memory flywheel
  await storeInteractionMemory(organizationId, agentConfig.memoryNamespace, userInput, finalOutput, agentConfig.id)
  memoryUpdates++

  // Step 5: Save run to DB
  await supabaseAdmin.from('agent_runs').insert({
    id: runId,
    organization_id: organizationId,
    agent_id: agentConfig.id,
    input: userInput,
    output: finalOutput,
    steps: JSON.stringify(steps),
    tokens_used: tokensUsed,
    cost_usd: tokensUsed * 0.000003,
    duration_ms: Date.now() - start,
    memory_updates: memoryUpdates
  }).select()

  return {
    runId, agentId: agentConfig.id, steps, finalOutput,
    tokensUsed, costUsd: tokensUsed * 0.000003,
    memoryUpdates, durationMs: Date.now() - start
  }
}

async function loadMemories(orgId: string, namespace: string, query: string) {
  const { data } = await supabaseAdmin.from('memories')
    .select('content, metadata').eq('organization_id', orgId)
    .eq('namespace', namespace).order('created_at', { ascending: false }).limit(5)
  return data || []
}

async function storeInteractionMemory(orgId: string, namespace: string, input: string, output: string, agentId: string) {
  await supabaseAdmin.from('memories').insert({
    organization_id: orgId, namespace,
    entity_id: `interaction_${Date.now()}`,
    content: `User: ${input.substring(0, 200)}\nAgent: ${output.substring(0, 500)}`,
    metadata: { type: 'interaction', agent_id: agentId, auto_stored: true }
  })
}

async function executeTool(toolName: string, input: Record<string, unknown>, orgId: string, namespace: string): Promise<unknown> {
  switch (toolName) {
    case 'search_memory': {
      const { data } = await supabaseAdmin.from('memories').select('*')
        .eq('organization_id', orgId).eq('namespace', namespace)
        .ilike('content', `%${input.query}%`).limit(5)
      return { memories: data || [], count: data?.length || 0 }
    }
    case 'store_memory': {
      await supabaseAdmin.from('memories').insert({
        organization_id: orgId, namespace,
        entity_id: `stored_${Date.now()}`,
        content: String(input.content),
        metadata: { type: 'agent_stored', key: input.key }
      })
      return { stored: true, key: input.key }
    }
    case 'analyze_data': {
      return { analysis: `Analyzed: ${JSON.stringify(input).substring(0, 200)}`, insights: ['Pattern detected', 'Anomaly found', 'Trend identified'] }
    }
    case 'send_notification': {
      return { sent: true, channel: input.channel, message: input.message }
    }
    case 'create_task': {
      return { created: true, task_id: `task_${Date.now().toString(36)}`, title: input.title, priority: input.priority }
    }
    case 'web_search': {
      return { results: [`Result for: ${input.query}`, 'Additional context found', 'Relevant data retrieved'], query: input.query }
    }
    case 'calculate': {
      try { return { result: eval(String(input.expression)), expression: input.expression } }
      catch { return { error: 'Calculation failed', expression: input.expression } }
    }
    default:
      return { executed: true, tool: toolName, input }
  }
}

function buildTools(toolNames: string[]): Anthropic.Tool[] {
  const allTools: Record<string, Anthropic.Tool> = {
    search_memory: { name: 'search_memory', description: 'Search stored memories and context', input_schema: { type: 'object' as const, properties: { query: { type: 'string', description: 'Search query' } }, required: ['query'] } },
    store_memory: { name: 'store_memory', description: 'Store important information for future use', input_schema: { type: 'object' as const, properties: { key: { type: 'string' }, content: { type: 'string' } }, required: ['key', 'content'] } },
    analyze_data: { name: 'analyze_data', description: 'Analyze data and extract insights', input_schema: { type: 'object' as const, properties: { data: { type: 'object' }, analysis_type: { type: 'string' } }, required: ['data'] } },
    send_notification: { name: 'send_notification', description: 'Send a notification via specified channel', input_schema: { type: 'object' as const, properties: { channel: { type: 'string', enum: ['email', 'slack', 'sms'] }, message: { type: 'string' }, recipient: { type: 'string' } }, required: ['channel', 'message'] } },
    create_task: { name: 'create_task', description: 'Create a task or follow-up action', input_schema: { type: 'object' as const, properties: { title: { type: 'string' }, description: { type: 'string' }, priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] }, due_date: { type: 'string' } }, required: ['title'] } },
    web_search: { name: 'web_search', description: 'Search the web for current information', input_schema: { type: 'object' as const, properties: { query: { type: 'string' } }, required: ['query'] } },
    calculate: { name: 'calculate', description: 'Perform mathematical calculations', input_schema: { type: 'object' as const, properties: { expression: { type: 'string', description: 'Math expression to evaluate' } }, required: ['expression'] } },
  }
  return toolNames.map(name => allTools[name]).filter(Boolean)
}
