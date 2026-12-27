const formatter = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })
const timeFormatter = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })

export function formatLastPlayed(timestamp?: number) {
  return timestamp ? formatter.format(timestamp) : 'Not played yet'
}

/** Reads inside a sentence: "today at 8:42 PM", "yesterday at 8:42 PM" or "on Sep 12". */
export function formatMoment(timestamp: number, now = Date.now()) {
  const day = (value: number) => new Date(value).setHours(0, 0, 0, 0)
  const daysAgo = Math.round((day(now) - day(timestamp)) / 86_400_000)
  if (daysAgo === 0 || daysAgo === 1) return `${daysAgo ? 'yesterday' : 'today'} at ${timeFormatter.format(timestamp)}`
  return `on ${formatter.format(timestamp)}`
}
