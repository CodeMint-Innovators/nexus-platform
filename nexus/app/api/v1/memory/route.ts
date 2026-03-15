import { NextRequest, NextResponse } from 'next/server'
import { validateApiKey, logUsage } from '@/lib/apiAuth'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  const start = Date.now()
  const auth = await validateApiKey(req.headers.get('Authorization'))
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 })

  let body: { action?: string; namespace?: string; entity_id?: string; data?: Record<string, unknown>; query?: string; top_k?: number; ttl?: string | null }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const action = body.action || 'store'
  const latency = Date.now() - start

  if (action === 'store') {
    if (!body.entity_id || !body.data) {
      return NextResponse.json({ error: '`entity_id` and `data` are required' }, { status: 400 })
    }

    const content = typeof body.data === 'string' ? body.data : JSON.stringify(body.data)

    const { data: memory, error } = await supabaseAdmin
      .from('memories')
      .upsert({
        organization_id: auth.organizationId,
        namespace: body.namespace || 'default',
        entity_id: body.entity_id,
        content,
        metadata: body.data,
        expires_at: body.ttl ? new Date(Date.now() + parseInt(body.ttl) * 1000).toISOString() : null
      }, { onConflict: 'organization_id,namespace,entity_id' })
      .select()
      .single()

    if (error) return NextResponse.json({ error: 'Failed to store memory', details: error.message }, { status: 500 })

    await logUsage({ organizationId: auth.organizationId!, apiKeyId: auth.keyId!, endpoint: 'remember', tokensUsed: 0, latencyMs: Date.now() - start, status: 'success', costUsd: 0.000001 })

    return NextResponse.json({
      id: `mem_${memory.id.substring(0, 8)}`,
      status: 'stored',
      entity_id: body.entity_id,
      namespace: body.namespace || 'default',
      indexed: true,
      created_at: memory.created_at
    })
  }

  if (action === 'retrieve') {
    if (!body.entity_id && !body.query) {
      return NextResponse.json({ error: '`entity_id` or `query` is required' }, { status: 400 })
    }

    let query = supabaseAdmin
      .from('memories')
      .select('*')
      .eq('organization_id', auth.organizationId!)
      .eq('namespace', body.namespace || 'default')

    if (body.entity_id) query = query.eq('entity_id', body.entity_id)
    if (body.top_k) query = query.limit(body.top_k)

    const { data: memories, error } = await query.order('created_at', { ascending: false })
    if (error) return NextResponse.json({ error: 'Retrieval failed' }, { status: 500 })

    await logUsage({ organizationId: auth.organizationId!, apiKeyId: auth.keyId!, endpoint: 'remember', tokensUsed: 0, latencyMs: Date.now() - start, status: 'success', costUsd: 0.0000005 })

    return NextResponse.json({
      id: `ret_${Date.now().toString(36)}`,
      status: 'retrieved',
      count: memories.length,
      memories: memories.map(m => ({
        id: m.id,
        entity_id: m.entity_id,
        content: m.content,
        metadata: m.metadata,
        created_at: m.created_at
      }))
    })
  }

  if (action === 'delete') {
    const { error } = await supabaseAdmin
      .from('memories')
      .delete()
      .eq('organization_id', auth.organizationId!)
      .eq('entity_id', body.entity_id!)

    if (error) return NextResponse.json({ error: 'Delete failed' }, { status: 500 })
    return NextResponse.json({ status: 'deleted', entity_id: body.entity_id })
  }

  return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
}

export async function GET(req: NextRequest) {
  const auth = await validateApiKey(req.headers.get('Authorization'))
  if (!auth.valid) return NextResponse.json({ error: auth.error }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const namespace = searchParams.get('namespace') || 'default'
  const entityId = searchParams.get('entity_id')
  const limit = parseInt(searchParams.get('limit') || '20')

  let query = supabaseAdmin.from('memories').select('*').eq('organization_id', auth.organizationId!).eq('namespace', namespace).limit(limit).order('created_at', { ascending: false })
  if (entityId) query = query.eq('entity_id', entityId)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: 'Failed to list memories' }, { status: 500 })
  return NextResponse.json({ count: data.length, memories: data })
}
