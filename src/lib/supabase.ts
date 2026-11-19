import { createClient } from '@supabase/supabase-js'

function getSupabaseClient() {
  const supabaseUrl = process.env.SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export const PROOF_BUCKET = 'proof-uploads'
export const supabase = {
  storage: {
    from: (bucket: string) => getSupabaseClient().storage.from(bucket),
  },
}

export async function withSignedFilePaths<T extends { filePath: string }>(items: T[]) {
  return Promise.all(items.map(async (item) => {
    if (!item.filePath) return { ...item, filePath: '' }
    try {
      const { data } = await supabase.storage.from(PROOF_BUCKET).createSignedUrl(item.filePath, 60 * 60)
      return { ...item, filePath: data?.signedUrl || '' }
    } catch (error) {
      console.error('Signed URL error:', error)
      return { ...item, filePath: '' }
    }
  }))
}