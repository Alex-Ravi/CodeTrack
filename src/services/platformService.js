/**
 * Mock Platform Integration Service (Phase 2)
 * --------------------------------------------
 * Simulates syncing LeetCode and Codeforces account stats using configurable handles.
 * Designed as an adapter boundary so Phase 7 can swap these calls directly to:
 *   - GET /api/integrations/leetcode/:handle
 *   - GET /api/integrations/codeforces/:handle
 */

function hashString(str = '') {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function getCodeforcesRank(rating) {
  if (rating >= 2400) return 'Grandmaster'
  if (rating >= 2100) return 'Master'
  if (rating >= 1900) return 'Candidate Master'
  if (rating >= 1600) return 'Expert'
  if (rating >= 1400) return 'Specialist'
  if (rating >= 1200) return 'Pupil'
  return 'Newbie'
}

export async function syncLeetCodeAccount(handle, currentStats) {
  const cleanHandle = handle.trim()
  if (!cleanHandle) {
    throw new Error('Please enter a valid LeetCode username.')
  }

  await delay(650)

  const seed = hashString(cleanHandle.toLowerCase())
  const isSameHandle = Boolean(currentStats && currentStats.totalSolved > 0)
  const deltaSolved = isSameHandle ? (seed % 3) + 1 : 0

  const easy = isSameHandle ? currentStats.easy + (deltaSolved >= 1 ? 1 : 0) : 55 + (seed % 60)
  const medium = isSameHandle ? currentStats.medium + (deltaSolved >= 2 ? 1 : 0) : 65 + (seed % 80)
  const hard = isSameHandle ? currentStats.hard + (deltaSolved === 3 ? 1 : 0) : 12 + (seed % 28)
  const rating = isSameHandle
    ? currentStats.rating + ((seed % 2 === 0 ? 1 : -1) * (seed % 15))
    : 1500 + (seed % 420)

  return {
    handle: cleanHandle,
    connected: true,
    lastSyncedAt: new Date().toISOString(),
    source: 'mock',
    deltaSolved,
    stats: {
      totalSolved: easy + medium + hard,
      easy,
      medium,
      hard,
      rating,
      maxRating: Math.max(rating, currentStats?.maxRating || rating),
      globalRank: 18000 + (seed % 75000),
      contestsAttended: (currentStats?.contestsAttended || 8) + (isSameHandle ? 0 : seed % 12),
      acceptanceRate: Number((54 + (seed % 22) + (seed % 10) * 0.1).toFixed(1)),
    },
  }
}

export async function syncCodeforcesAccount(handle, currentStats) {
  const cleanHandle = handle.trim()
  if (!cleanHandle) {
    throw new Error('Please enter a valid Codeforces handle.')
  }

  await delay(700)

  const seed = hashString(cleanHandle.toLowerCase())
  const isSameHandle = Boolean(currentStats && currentStats.totalSolved > 0)
  const deltaSolved = isSameHandle ? (seed % 2) + 1 : 0

  const totalSolved = isSameHandle ? currentStats.totalSolved + deltaSolved : 40 + (seed % 110)
  const rating = isSameHandle
    ? currentStats.rating + ((seed % 3 === 0 ? -1 : 1) * (6 + (seed % 18)))
    : 1150 + (seed % 600)
  const maxRating = Math.max(rating, currentStats?.maxRating || rating)

  return {
    handle: cleanHandle,
    connected: true,
    lastSyncedAt: new Date().toISOString(),
    source: 'mock',
    deltaSolved,
    stats: {
      totalSolved,
      rating,
      maxRating,
      rank: getCodeforcesRank(rating),
      maxRank: getCodeforcesRank(maxRating),
      contestsAttended: (currentStats?.contestsAttended || 6) + (isSameHandle ? 0 : seed % 14),
    },
  }
}
