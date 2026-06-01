import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { userId, outputResources } = await req.json()

    if (!userId || !outputResources || !Array.isArray(outputResources) || outputResources.length === 0) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const { data: player, error: fetchError } = await supabase
      .from('player_data')
      .select('inventory')
      .eq('id', userId)
      .single()

    let inventory: Record<string, number>
    if (fetchError || !player) {
      console.error('Player not found, creating row.', fetchError?.message)
      const { error: upsertError } = await supabase
        .from('player_data')
        .upsert({ id: userId }, { onConflict: 'id' })
      if (upsertError) {
        console.error('Upsert failed:', upsertError.message)
        return new Response(JSON.stringify({ error: 'Upsert failed: ' + upsertError.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      inventory = {}
    } else {
      inventory = player.inventory && typeof player.inventory === 'object'
        ? { ...player.inventory as Record<string, number> }
        : {}
    }

    for (const resource of outputResources) {
      inventory[resource] = (inventory[resource] || 0) + 1
    }

    const { error: updateError } = await supabase
      .from('player_data')
      .update({ inventory, last_saved: new Date().toISOString() })
      .eq('id', userId)

    if (updateError) {
      console.error('Update failed:', updateError.message)
      return new Response(JSON.stringify({ error: 'Failed to update inventory: ' + updateError.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    return new Response(JSON.stringify({ success: true, inventory }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Internal error'
    console.error('Unhandled error:', msg)
    return new Response(JSON.stringify({ error: msg }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
