export const REVISION_INTERVALS = [3, 7, 15, 30]

const DAY_MS = 24 * 60 * 60 * 1000

export function startOfDay(dateInput = new Date()) {
  const d = new Date(dateInput)
  d.setHours(0, 0, 0, 0)
  return d
}

export function addDays(dateInput, days) {
  const d = startOfDay(dateInput)
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

export function daysUntil(dateIso) {
  if (!dateIso) return null
  const diff = startOfDay(dateIso).getTime() - startOfDay().getTime()
  return Math.round(diff / DAY_MS)
}

export function formatRelativeDue(dateIso) {
  const days = daysUntil(dateIso)
  if (days === null) return 'Not scheduled'
  if (days < -1) return `${Math.abs(days)}d overdue`
  if (days === -1) return '1d overdue'
  if (days === 0) return 'Due today'
  if (days === 1) return 'Tomorrow'
  return `In ${days} days`
}

export function createInitialRevision(baseDate = new Date()) {
  return {
    stageIndex: 0, // index into REVISION_INTERVALS (0=3d, 1=7d, 2=15d, 3=30d)
    intervalDays: REVISION_INTERVALS[0],
    nextReviewAt: addDays(baseDate, REVISION_INTERVALS[0]),
    lastReviewedAt: null,
    reviewCount: 0,
    mastered: false,
    history: [],
  }
}

/**
 * Advance spaced-repetition schedule based on recall confidence.
 * - again: reset back to 3-day stage
 * - hard: repeat current stage interval
 * - good: advance one stage (3 -> 7 -> 15 -> 30 -> mastered)
 * - easy: skip one stage forward
 */
export function applyRevisionOutcome(revision, confidence, now = new Date()) {
  const current = revision || createInitialRevision(now)
  let nextStage = current.stageIndex ?? 0
  let mastered = false

  if (confidence === 'again') {
    nextStage = 0
  } else if (confidence === 'hard') {
    nextStage = Math.max(0, current.stageIndex ?? 0)
  } else if (confidence === 'good') {
    if ((current.stageIndex ?? 0) >= REVISION_INTERVALS.length - 1) {
      mastered = true
      nextStage = REVISION_INTERVALS.length - 1
    } else {
      nextStage = (current.stageIndex ?? 0) + 1
    }
  } else if (confidence === 'easy') {
    if ((current.stageIndex ?? 0) >= REVISION_INTERVALS.length - 2) {
      mastered = true
      nextStage = REVISION_INTERVALS.length - 1
    } else {
      nextStage = (current.stageIndex ?? 0) + 2
    }
  }

  const intervalDays = REVISION_INTERVALS[nextStage]
  const reviewedAt = now.toISOString()

  return {
    stageIndex: nextStage,
    intervalDays,
    nextReviewAt: mastered ? null : addDays(now, intervalDays),
    lastReviewedAt: reviewedAt,
    reviewCount: (current.reviewCount ?? 0) + 1,
    mastered,
    history: [
      ...(current.history || []),
      {
        date: reviewedAt,
        confidence,
        intervalDays,
      },
    ],
  }
}

export function classifyRevisionBucket(problem) {
  const rev = problem.revision
  if (!rev) return 'unscheduled'
  if (rev.mastered) return 'mastered'
  const diff = daysUntil(rev.nextReviewAt)
  if (diff === null) return 'unscheduled'
  if (diff < 0) return 'overdue'
  if (diff === 0) return 'due'
  return 'upcoming'
}

export function getRevisionBuckets(problems) {
  const buckets = {
    overdue: [],
    due: [],
    upcoming: [],
    mastered: [],
  }

  for (const p of problems) {
    if (!p.revision) continue
    const bucket = classifyRevisionBucket(p)
    if (buckets[bucket]) {
      buckets[bucket].push(p)
    }
  }

  const byDueDate = (a, b) =>
    new Date(a.revision?.nextReviewAt || 0).getTime() -
    new Date(b.revision?.nextReviewAt || 0).getTime()

  buckets.overdue.sort(byDueDate)
  buckets.due.sort(byDueDate)
  buckets.upcoming.sort(byDueDate)
  buckets.mastered.sort(
    (a, b) =>
      new Date(b.revision?.lastReviewedAt || 0).getTime() -
      new Date(a.revision?.lastReviewedAt || 0).getTime()
  )

  return buckets
}
