// Trust badges for a list of user ids → { [userId]: { email_verified, payouts_ready, payment_verified } }.
// Reads booleans from the trust_badges() database function; never emails or account ids.
export async function getTrustBadges(supabase, ids) {
  const unique = [...new Set(ids)].filter(Boolean).slice(0, 100)
  if (!unique.length) return {}
  const { data, error } = await supabase.rpc('trust_badges', { ids: unique })
  if (error) console.error('[trust] badges failed', error.message)
  return Object.fromEntries((data || []).map((b) => [b.user_id, b]))
}
