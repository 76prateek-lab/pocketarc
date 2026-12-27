export function formatDuration(milliseconds: number) {
  if (milliseconds < 60_000) return milliseconds > 0 ? 'Under a minute' : 'None yet'
  const totalMinutes = Math.floor(milliseconds / 60_000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
}
