import { supabaseAdmin } from './supabase'
import crypto from 'crypto'

export async function validateApiKey(authHeader: string | null): Promise<{
  valid: boolean
  organizationId?: string
  keyId?: string
  error?: string
}> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { valid: false, error: 'Missing or invalid Authorization header' }
  }

  const rawKey = authHeader.replace('Bearer ', '').trim()
  
  if (!rawKey.startsWith('nx_')) {
    return { valid: false, error: 'Invalid API key format' }
  }

  // Hash the key to look up in DB
  const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex')

  const { data: apiKey, error } = await supabaseAdmin
    .from('api_keys')
    .select('id, organization_id, is_active, expires_at')
    .eq('key_hash', keyHash)
    .single()

  if (error || !apiKey) {
    return { valid: false, error: 'API key not found' }
  }

  if (!apiKey.is_active) {
    return { valid: false, error: 'API key is disabled' }
  }

  if (apiKey.expires_at && new Date(apiKey.expires_at) < new Date()) {
    return { valid: false, error: 'API key has expired' }
  }

  // Update last_used_at
  await supabaseAdmin
    .from('api_keys')
    .update({ last_used_at: new Date().toISOString() })
    .eq('id', apiKey.id)

  return {
    valid: true,
    organizationId: apiKey.organization_id,
    keyId: apiKey.id
  }
}

export function generateApiKey(): { raw: string; hash: string; prefix: string } {
  const raw = `nx_live_${crypto.randomBytes(32).toString('hex')}`
  const hash = crypto.createHash('sha256').update(raw).digest('hex')
  const prefix = raw.substring(0, 16)
  return { raw, hash, prefix }
}

export async function logUsage(data: {
  organizationId: string
  apiKeyId: string
  endpoint: string
  tokensUsed: number
  latencyMs: number
  status: 'success' | 'error' | 'rate_limited'
  costUsd: number
  metadata?: Record<string, unknown>
}) {
  await supabaseAdmin.from('usage_logs').insert({
    organization_id: data.organizationId,
    api_key_id: data.apiKeyId,
    endpoint: data.endpoint,
    tokens_used: data.tokensUsed,
    latency_ms: data.latencyMs,
    status: data.status,
    cost_usd: data.costUsd,
    metadata: data.metadata || {}
  })
}
