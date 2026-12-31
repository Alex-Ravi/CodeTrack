export const STORAGE_KEY = 'codetrack_state_v1'

export function loadState(fallback) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return fallback
    return {
      ...fallback,
      ...parsed,
      user: { ...fallback.user, ...(parsed.user || {}) },
      accounts: {
        leetcode: { ...fallback.accounts.leetcode, ...(parsed.accounts?.leetcode || {}) },
        codeforces: { ...fallback.accounts.codeforces, ...(parsed.accounts?.codeforces || {}) },
      },
      preferences: { ...fallback.preferences, ...(parsed.preferences || {}) },
    }
  } catch {
    return fallback
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function clearState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore storage errors
  }
}

export function exportToJson(data, filename = 'codetrack-backup.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function exportProblemsToCsv(problems, filename = 'codetrack-problems.csv') {
  const headers = [
    'Title',
    'Platform',
    'Difficulty',
    'Topic',
    'Status',
    'Attempts',
    'Rating',
    'Solved Date',
    'Time Complexity',
    'Space Complexity',
    'URL',
  ]
  const escape = (val) => {
    const str = String(val ?? '')
    return `"${str.replaceAll('"', '""')}"`
  }
  const rows = problems.map((p) =>
    [
      p.title,
      p.platform,
      p.difficulty,
      p.topic,
      p.status,
      p.attempts ?? 1,
      p.rating ?? '',
      p.solvedAt ? p.solvedAt.slice(0, 10) : '',
      p.note?.timeComplexity ?? '',
      p.note?.spaceComplexity ?? '',
      p.url ?? '',
    ]
      .map(escape)
      .join(',')
  )
  const csv = [headers.map(escape).join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
