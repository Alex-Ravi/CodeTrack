import { startOfDay, classifyRevisionBucket } from './revision'

const DAY_MS = 24 * 60 * 60 * 1000

export function toDateKey(dateInput) {
  const d = startOfDay(dateInput)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function computeActivityCounts(problems, activityLog = {}) {
  const counts = { ...activityLog }

  for (const p of problems) {
    if (p.solvedAt) {
      const key = toDateKey(p.solvedAt)
      counts[key] = Math.max(counts[key] || 0, 1)
    }
    for (const h of p.revision?.history || []) {
      const key = toDateKey(h.date)
      counts[key] = Math.max(counts[key] || 0, 1)
    }
  }

  return counts
}

export function computeStreak(counts) {
  const today = startOfDay()
  let current = 0
  let cursor = new Date(today)

  // Allow streak to continue if today has no activity yet but yesterday does
  if (!counts[toDateKey(cursor)]) {
    cursor.setDate(cursor.getDate() - 1)
  }

  while (counts[toDateKey(cursor)] > 0) {
    current += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  // Longest streak across all recorded dates
  const activeDates = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .map(([key]) => startOfDay(key + 'T00:00:00').getTime())
    .sort((a, b) => a - b)

  let longest = 0
  let running = 0
  for (let i = 0; i < activeDates.length; i++) {
    if (i === 0 || activeDates[i] - activeDates[i - 1] === DAY_MS) {
      running += 1
    } else if (activeDates[i] !== activeDates[i - 1]) {
      running = 1
    }
    if (running > longest) longest = running
  }

  return { current, longest }
}

export function computeWeeklySeries(counts) {
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const today = startOfDay()
  const series = []

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = toDateKey(d)
    series.push({
      label: labels[d.getDay()],
      date: key,
      problems: counts[key] || 0,
    })
  }
  return series
}

export function computeMonthlySeries(counts) {
  const today = startOfDay()
  const series = []

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = toDateKey(d)
    series.push({
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      shortLabel: String(d.getDate()),
      date: key,
      problems: counts[key] || 0,
    })
  }
  return series
}

export function computeHeatmapGrid(counts, weeks = 16) {
  const today = startOfDay()
  const totalDays = weeks * 7
  const endDay = new Date(today)
  const dayOfWeek = endDay.getDay() // 0 = Sun
  const startDay = new Date(endDay)
  startDay.setDate(endDay.getDate() - (totalDays - 1) + (6 - dayOfWeek))

  const columns = []
  let activeDays = 0
  let totalContributions = 0

  for (let w = 0; w < weeks; w++) {
    const days = []
    for (let d = 0; d < 7; d++) {
      const current = new Date(startDay)
      current.setDate(startDay.getDate() + w * 7 + d)
      const isFuture = current.getTime() > today.getTime()
      const key = toDateKey(current)
      const count = isFuture ? 0 : counts[key] || 0
      if (!isFuture && count > 0) {
        activeDays += 1
        totalContributions += count
      }
      days.push({
        date: key,
        label: current.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        month: current.toLocaleDateString('en-US', { month: 'short' }),
        count,
        isFuture,
      })
    }
    columns.push(days)
  }

  return { columns, activeDays, totalContributions }
}

export function computeTopicAnalytics(problems) {
  const map = new Map()

  for (const p of problems) {
    const topic = p.topic || 'General'
    if (!map.has(topic)) {
      map.set(topic, {
        topic,
        total: 0,
        solved: 0,
        attempted: 0,
        revisit: 0,
        todo: 0,
        easy: 0,
        medium: 0,
        hard: 0,
        totalAttempts: 0,
        hasNotes: 0,
        dueCount: 0,
        masteredCount: 0,
      })
    }
    const entry = map.get(topic)
    entry.total += 1
    if (p.status === 'Solved') entry.solved += 1
    else if (p.status === 'Attempted') entry.attempted += 1
    else if (p.status === 'Revisit') entry.revisit += 1
    else entry.todo += 1

    if (p.difficulty === 'Easy') entry.easy += 1
    else if (p.difficulty === 'Medium') entry.medium += 1
    else if (p.difficulty === 'Hard') entry.hard += 1

    entry.totalAttempts += p.attempts ?? (p.status === 'Solved' ? 1 : 0)
    if (p.note && (p.note.approach || p.note.mistakes)) entry.hasNotes += 1

    const bucket = classifyRevisionBucket(p)
    if (bucket === 'overdue' || bucket === 'due') entry.dueCount += 1
    if (bucket === 'mastered') entry.masteredCount += 1
  }

  return Array.from(map.values())
    .map((entry) => {
      const solveRate = entry.total > 0 ? Math.round((entry.solved / entry.total) * 100) : 0
      const avgAttempts =
        entry.solved + entry.attempted + entry.revisit > 0
          ? Number((entry.totalAttempts / (entry.solved + entry.attempted + entry.revisit)).toFixed(1))
          : 0
      const hardWeight = entry.total > 0 ? (entry.hard * 2 + entry.medium) / entry.total : 0
      // Lower mastery score => weaker topic
      const masteryScore = Math.max(
        5,
        Math.min(
          100,
          Math.round(
            solveRate * 0.65 +
              Math.min(100, (entry.solved / 3) * 100) * 0.2 +
              (entry.revisit === 0 ? 15 : Math.max(0, 15 - entry.revisit * 5)) -
              Math.max(0, (avgAttempts - 1.5) * 8) -
              entry.dueCount * 4 +
              hardWeight * 2
          )
        )
      )
      const level =
        masteryScore >= 75 ? 'Strong' : masteryScore >= 52 ? 'Developing' : 'Weak'

      const recommendation =
        entry.revisit > 0
          ? `Revisit ${entry.revisit} flagged ${entry.topic} problem${entry.revisit > 1 ? 's' : ''}`
          : entry.dueCount > 0
            ? `Complete ${entry.dueCount} due spaced revision${entry.dueCount > 1 ? 's' : ''}`
            : solveRate < 60
              ? `Solve ${entry.total - entry.solved} remaining ${entry.topic} problem${entry.total - entry.solved > 1 ? 's' : ''}`
              : avgAttempts >= 2.2
                ? `Review notes to cut retry rate (${avgAttempts} avg attempts)`
                : entry.hard === 0
                  ? `Add 1 Hard ${entry.topic} challenge to stretch depth`
                  : `Maintain cadence with 1 problem every 2 weeks`

      return {
        ...entry,
        solveRate,
        avgAttempts,
        masteryScore,
        level,
        recommendation,
      }
    })
    .sort((a, b) => a.masteryScore - b.masteryScore)
}

export function computeDashboardMetrics(state) {
  const { problems, activityLog, accounts, goals } = state
  const counts = computeActivityCounts(problems, activityLog)
  const streak = computeStreak(counts)
  const weeklySeries = computeWeeklySeries(counts)
  const monthlySeries = computeMonthlySeries(counts)
  const weeklySolved = weeklySeries.reduce((sum, d) => sum + d.problems, 0)
  const monthlySolved = monthlySeries.reduce((sum, d) => sum + d.problems, 0)

  const trackerSolved = problems.filter((p) => p.status === 'Solved').length
  const totalSynced =
    (accounts.leetcode.connected ? accounts.leetcode.stats.totalSolved : 0) +
    (accounts.codeforces.connected ? accounts.codeforces.stats.totalSolved : 0)

  const easyCount = problems.filter((p) => p.difficulty === 'Easy' && p.status === 'Solved').length
  const mediumCount = problems.filter((p) => p.difficulty === 'Medium' && p.status === 'Solved').length
  const hardCount = problems.filter((p) => p.difficulty === 'Hard' && p.status === 'Solved').length

  const platformEasy =
    (accounts.leetcode.connected ? accounts.leetcode.stats.easy : 0)
  const platformMedium =
    (accounts.leetcode.connected ? accounts.leetcode.stats.medium : 0)
  const platformHard =
    (accounts.leetcode.connected ? accounts.leetcode.stats.hard : 0)

  const dueCount = problems.filter((p) => {
    const b = classifyRevisionBucket(p)
    return b === 'overdue' || b === 'due'
  }).length

  const overdueCount = problems.filter((p) => classifyRevisionBucket(p) === 'overdue').length

  const weeklyGoal = goals.find((g) => g.metric === 'weekly_problems')
  const weeklyTarget = weeklyGoal?.target || 20
  const weeklyProgress = Math.min(100, Math.round((weeklySolved / weeklyTarget) * 100))

  const notesCount = problems.filter(
    (p) => p.note && (p.note.approach?.trim() || p.note.mistakes?.trim() || p.note.code?.trim())
  ).length

  const topicStats = computeTopicAnalytics(problems)

  return {
    counts,
    streak,
    weeklySeries,
    monthlySeries,
    weeklySolved,
    monthlySolved,
    weeklyTarget,
    weeklyProgress,
    trackerSolved,
    totalTracked: problems.length,
    totalDisplayed: totalSynced > 0 ? totalSynced : trackerSolved,
    difficulty: {
      easy: platformEasy > 0 ? platformEasy : easyCount,
      medium: platformMedium > 0 ? platformMedium : mediumCount,
      hard: platformHard > 0 ? platformHard : hardCount,
      trackerEasy: easyCount,
      trackerMedium: mediumCount,
      trackerHard: hardCount,
    },
    dueCount,
    overdueCount,
    notesCount,
    topicStats,
    weakTopics: topicStats.filter((t) => t.level === 'Weak'),
  }
}

export function formatShortDate(dateIso) {
  if (!dateIso) return '—'
  return new Date(dateIso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatRelativeTime(dateIso) {
  if (!dateIso) return 'Never'
  const diffMs = Date.now() - new Date(dateIso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}
