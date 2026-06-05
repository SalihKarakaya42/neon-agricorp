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
    const { userId, recipeName, inputs, waterCost, energyCost, newJobs } = await req.json()

    if (!userId || !recipeName || !inputs || !newJobs) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    let { data: player } = await supabase
      .from('player_data')
      .select('water, energy, inventory, factory_jobs')
      .eq('id', userId)
      .single()

    if (!player) {
      await supabase.from('player_data').upsert({ id: userId }, { onConflict: 'id' })
      player = { water: 500, energy: 1000, inventory: {} }
    }

    const inventory = player.inventory && typeof player.inventory === 'object'
      ? { ...player.inventory as Record<string, number> }
      : {}

    if (Number(player.water) < waterCost) {
      return new Response(JSON.stringify({ error: 'Insufficient water' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }
    if (Number(player.energy) < energyCost) {
      return new Response(JSON.stringify({ error: 'Insufficient energy' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }
    for (const [res, qty] of Object.entries(inputs)) {
      if ((inventory[res] || 0) < qty) {
        return new Response(JSON.stringify({ error: `Insufficient ${res}` }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
    }

    for (const [res, qty] of Object.entries(inputs)) {
      inventory[res] = (inventory[res] || 0) - qty
      if (inventory[res] <= 0) delete inventory[res]
    }

    // Mevcut factory_jobs'u al
    const currentJobs = player.factory_jobs || [];
    const updatedJobs = [...currentJobs, ...newJobs];

    const { error: updateError } = await supabase
      .from('player_data')
      .update({
        water: Number(player.water) - waterCost,
        energy: Number(player.energy) - energyCost,
        inventory,
        factory_jobs: updatedJobs,
        last_saved: new Date().toISOString(),
      })
      .eq('id', userId)

    if (updateError) {
      return new Response(JSON.stringify({ error: 'Failed to update player data' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    return new Response(JSON.stringify({ success: true, inventory, water: Number(player.water) - waterCost, energy: Number(player.energy) - energyCost }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Internal error' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
