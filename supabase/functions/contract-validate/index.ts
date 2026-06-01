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
    const { userId, contractId, requiredItems, rewardCredits, rewardExp } = await req.json()

    if (!userId || !contractId || !requiredItems) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    let { data: player } = await supabase
      .from('player_data')
      .select('credits, inventory')
      .eq('id', userId)
      .single()

    if (!player) {
      await supabase.from('player_data').upsert({ id: userId }, { onConflict: 'id' })
      player = { credits: 1000, inventory: {} }
    }

    const inventory = player.inventory && typeof player.inventory === 'object'
      ? { ...player.inventory as Record<string, number> }
      : {}

    for (const [item, qty] of Object.entries(requiredItems)) {
      if ((inventory[item] || 0) < qty) {
        return new Response(JSON.stringify({ error: `Insufficient ${item}: need ${qty}, have ${inventory[item] || 0}` }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
    }

    for (const [item, qty] of Object.entries(requiredItems)) {
      inventory[item] = (inventory[item] || 0) - qty
      if (inventory[item] <= 0) delete inventory[item]
    }

    const { error: updateError } = await supabase
      .from('player_data')
      .update({
        credits: Number(player.credits) + rewardCredits,
        inventory,
        last_saved: new Date().toISOString(),
      })
      .eq('id', userId)

    if (updateError) {
      return new Response(JSON.stringify({ error: 'Failed to update player data' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    return new Response(JSON.stringify({
      success: true,
      inventory,
      credits: Number(player.credits) + rewardCredits,
      rewardExp,
      contractId,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Internal error' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
