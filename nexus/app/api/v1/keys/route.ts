import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { generateApiKey } from '@/lib/apiAuth'
import { createClient } from '@supabase/supabase-js'

async function getOrgForUser(userId: string) {
  const { data } = await supabaseAdmin.from('organizations').select('*').eq('owner_id', userId).single()
  return data
}

export async function POST(req: NextRequest) {
  // Get user from auth header (JWT from Supabase)
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabaseClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: authHeader } } }
  )
  const { data: { user } } = await supabaseClient.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let org = await getOrgForUser(user.id)

  // Auto-create org if doesn't exist
  if (!org) {
    const slug = `org-${user.id.substring(0, 8)}`
    const { data: newOrg, error } = await supabaseAdmin.from('organizations').insert({
      name: user.email?.split('@')[0] || 'My Organization',
      slug,
      owner_id: user.id,
      plan: 'builder'
    }).select().single()
    if (error) return NextResponse.json({ error: 'Failed to create organization' }, { status: 500 })
    org = newOrg
  }

  const { raw, hash, prefix } = generateApiKey()
  const body = await req.json().catch(() => ({}))
  const keyName = body.name || 'Default Key'

  const { error } = await supabaseAdmin.from('api_keys').insert({
    organization_id: org.id,
    name: keyName,
    key_hash: hash,
    key_prefix: prefix
  })

  if (error) return NextResponse.json({ error: 'Failed to create API key', details: error.message }, { status: 500 })

  // Return the raw key ONCE — never stored
  return NextResponse.json({
    key: raw,
    prefix,
    name: keyName,
    organization_id: org.id,
    message: 'Store this key securely — it will never be shown again.'
  }, { status: 201 })
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabaseClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: authHeader } } }
  )
  const { data: { user } } = await supabaseClient.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const org = await getOrgForUser(user.id)
  if (!org) return NextResponse.json({ keys: [] })

  const { data: keys } = await supabaseAdmin
    .from('api_keys')
    .select('id, name, key_prefix, is_active, last_used_at, created_at')
    .eq('organization_id', org.id)
    .order('created_at', { ascending: false })

  return NextResponse.json({ keys: keys || [], organization: org })
}

export async function DELETE(req: NextRequest) {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabaseClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: authHeader } } }
  )
  const { data: { user } } = await supabaseClient.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const keyId = searchParams.get('id')
  if (!keyId) return NextResponse.json({ error: 'Key ID required' }, { status: 400 })

  await supabaseAdmin.from('api_keys').update({ is_active: false }).eq('id', keyId)
  return NextResponse.json({ status: 'revoked' })
}
