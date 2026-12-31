import { useCallback, useEffect, useMemo, useState } from 'react'
import { initialSeedState } from '../data/seedData'
import { clearState, loadState, saveState } from '../utils/storage'
import { applyRevisionOutcome, createInitialRevision } from '../utils/revision'
import { computeDashboardMetrics, toDateKey } from '../utils/analytics'
import { syncCodeforcesAccount, syncLeetCodeAccount } from '../services/platformService'
import { AppContext } from './useApp'

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function AppProvider({ children }) {
  const [state, setState] = useState(() => loadState(initialSeedState))
  const [toasts, setToasts] = useState([])
  const [syncing, setSyncing] = useState({ leetcode: false, codeforces: false })

  useEffect(() => {
    saveState(state)
  }, [state])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = makeId('toast')
      setToasts((prev) => [...prev.slice(-3), { id, message, type }])
      window.setTimeout(() => {
        dismissToast(id)
      }, 3200)
    },
    [dismissToast]
  )

  const recordTodayActivity = useCallback((prevLog, amount = 1) => {
    const key = toDateKey(new Date())
    return {
      ...prevLog,
      [key]: (prevLog[key] || 0) + amount,
    }
  }, [])

  // --- Problems CRUD ---
  const addProblem = useCallback(
    (payload) => {
      const nowIso = new Date().toISOString()
      const isSolved = payload.status === 'Solved'
      const shouldSchedule =
        payload.scheduleRevision ?? (state.preferences.autoScheduleOnSolve && isSolved)

      const newProblem = {
        id: makeId('p'),
        title: payload.title.trim(),
        platform: payload.platform || 'LeetCode',
        platformId: payload.platformId?.trim() || '',
        url: payload.url?.trim() || '',
        topic: payload.topic || 'Arrays & Hashing',
        difficulty: payload.difficulty || 'Medium',
        status: payload.status || 'Todo',
        attempts: Number(payload.attempts) || (isSolved ? 1 : 0),
        rating: payload.rating ? Number(payload.rating) : null,
        tags: payload.tags || [],
        starred: Boolean(payload.starred),
        solvedAt: isSolved ? nowIso : null,
        revision: shouldSchedule ? createInitialRevision(new Date()) : null,
        note: {
          approach: payload.note?.approach || '',
          mistakes: payload.note?.mistakes || '',
          timeComplexity: payload.note?.timeComplexity || '',
          spaceComplexity: payload.note?.spaceComplexity || '',
          code: payload.note?.code || '',
          takeaways: payload.note?.takeaways || '',
          updatedAt: payload.note?.approach || payload.note?.mistakes ? nowIso : null,
        },
      }

      setState((prev) => ({
        ...prev,
        problems: [newProblem, ...prev.problems],
        activityLog: isSolved ? recordTodayActivity(prev.activityLog, 1) : prev.activityLog,
      }))
      showToast(`Added "${newProblem.title}"`)
      return newProblem
    },
    [recordTodayActivity, showToast, state.preferences.autoScheduleOnSolve]
  )

  const updateProblem = useCallback(
    (id, patch) => {
      setState((prev) => {
        const nowIso = new Date().toISOString()
        let bumpActivity = false
        const problems = prev.problems.map((p) => {
          if (p.id !== id) return p
          const nextStatus = patch.status ?? p.status
          const becameSolved = nextStatus === 'Solved' && p.status !== 'Solved'
          if (becameSolved) bumpActivity = true

          return {
            ...p,
            ...patch,
            solvedAt: becameSolved
              ? nowIso
              : nextStatus !== 'Solved' && patch.status
                ? p.solvedAt
                : p.solvedAt,
            revision:
              becameSolved && !p.revision && prev.preferences.autoScheduleOnSolve
                ? createInitialRevision(new Date())
                : patch.revision !== undefined
                  ? patch.revision
                  : p.revision,
          }
        })
        return {
          ...prev,
          problems,
          activityLog: bumpActivity ? recordTodayActivity(prev.activityLog, 1) : prev.activityLog,
        }
      })
    },
    [recordTodayActivity]
  )

  const deleteProblem = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        problems: prev.problems.filter((p) => p.id !== id),
      }))
      showToast('Problem removed', 'info')
    },
    [showToast]
  )

  const toggleStar = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      problems: prev.problems.map((p) => (p.id === id ? { ...p, starred: !p.starred } : p)),
    }))
  }, [])

  // --- Notes ---
  const saveNote = useCallback(
    (problemId, notePatch) => {
      const nowIso = new Date().toISOString()
      setState((prev) => ({
        ...prev,
        problems: prev.problems.map((p) =>
          p.id === problemId
            ? {
                ...p,
                note: {
                  ...p.note,
                  ...notePatch,
                  updatedAt: nowIso,
                },
              }
            : p
        ),
      }))
      showToast('Note saved')
    },
    [showToast]
  )

  const clearNote = useCallback(
    (problemId) => {
      setState((prev) => ({
        ...prev,
        problems: prev.problems.map((p) =>
          p.id === problemId
            ? {
                ...p,
                note: {
                  approach: '',
                  mistakes: '',
                  timeComplexity: '',
                  spaceComplexity: '',
                  code: '',
                  takeaways: '',
                  updatedAt: null,
                },
              }
            : p
        ),
      }))
      showToast('Note cleared', 'info')
    },
    [showToast]
  )

  // --- Smart Revision Scheduler ---
  const reviewProblem = useCallback(
    (problemId, confidence) => {
      setState((prev) => ({
        ...prev,
        problems: prev.problems.map((p) => {
          if (p.id !== problemId) return p
          const nextRev = applyRevisionOutcome(p.revision, confidence, new Date())
          const nextStatus = confidence === 'again' ? 'Revisit' : p.status === 'Revisit' ? 'Solved' : p.status
          return {
            ...p,
            status: nextStatus,
            attempts: (p.attempts || 0) + (confidence === 'again' ? 1 : 0),
            revision: nextRev,
          }
        }),
        activityLog: recordTodayActivity(prev.activityLog, 1),
      }))
      const labels = {
        again: 'Reset to 3-day interval',
        hard: 'Scheduled at current interval',
        good: 'Advanced to next interval!',
        easy: 'Boosted ahead on schedule!',
      }
      showToast(labels[confidence] || 'Revision logged')
    },
    [recordTodayActivity, showToast]
  )

  const scheduleProblem = useCallback(
    (problemId, stageIndex = 0) => {
      const intervals = [3, 7, 15, 30]
      const days = intervals[stageIndex] ?? 3
      const next = new Date()
      next.setHours(0, 0, 0, 0)
      next.setDate(next.getDate() + days)
      setState((prev) => ({
        ...prev,
        problems: prev.problems.map((p) =>
          p.id === problemId
            ? {
                ...p,
                revision: {
                  stageIndex,
                  intervalDays: days,
                  nextReviewAt: next.toISOString(),
                  lastReviewedAt: p.revision?.lastReviewedAt || null,
                  reviewCount: p.revision?.reviewCount || 0,
                  mastered: false,
                  history: p.revision?.history || [],
                },
              }
            : p
        ),
      }))
      showToast(`Scheduled for review in ${days} days`)
    },
    [showToast]
  )

  const resetRevision = useCallback(
    (problemId) => {
      setState((prev) => ({
        ...prev,
        problems: prev.problems.map((p) =>
          p.id === problemId ? { ...p, revision: createInitialRevision(new Date()) } : p
        ),
      }))
      showToast('Revision cycle reset to 3 days', 'info')
    },
    [showToast]
  )

  // --- Contests ---
  const addContest = useCallback(
    (contest) => {
      const entry = {
        id: makeId('c'),
        platform: contest.platform,
        name: contest.name.trim(),
        date: new Date(contest.date || Date.now()).toISOString(),
        rank: Number(contest.rank) || 0,
        solved: Number(contest.solved) || 0,
        total: Number(contest.total) || 4,
        ratingBefore: Number(contest.ratingBefore) || 0,
        ratingAfter: Number(contest.ratingAfter) || 0,
        notes: contest.notes?.trim() || '',
      }
      setState((prev) => {
        const key = entry.platform === 'Codeforces' ? 'codeforces' : 'leetcode'
        const updatedAccounts = entry.ratingAfter
          ? {
              ...prev.accounts,
              [key]: {
                ...prev.accounts[key],
                stats: {
                  ...prev.accounts[key].stats,
                  rating: entry.ratingAfter,
                  maxRating: Math.max(prev.accounts[key].stats.maxRating || 0, entry.ratingAfter),
                  contestsAttended: (prev.accounts[key].stats.contestsAttended || 0) + 1,
                },
              },
            }
          : prev.accounts
        return {
          ...prev,
          contests: [...prev.contests, entry],
          accounts: updatedAccounts,
        }
      })
      showToast(`Logged ${entry.name}`)
    },
    [showToast]
  )

  const deleteContest = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        contests: prev.contests.filter((c) => c.id !== id),
      }))
      showToast('Contest entry deleted', 'info')
    },
    [showToast]
  )

  // --- Goals ---
  const addGoal = useCallback(
    (goal) => {
      setState((prev) => ({
        ...prev,
        goals: [
          ...prev.goals,
          {
            id: makeId('g'),
            title: goal.title.trim(),
            metric: goal.metric,
            target: Number(goal.target) || 10,
            unit: goal.unit || 'items',
            category: goal.category || 'Custom',
          },
        ],
      }))
      showToast('Goal added')
    },
    [showToast]
  )

  const updateGoal = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }))
    showToast('Goal updated')
  }, [showToast])

  const deleteGoal = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== id),
      }))
      showToast('Goal deleted', 'info')
    },
    [showToast]
  )

  // --- Platform Account Integration (Mock Sync Adapter) ---
  const updateUserProfile = useCallback(
    (userPatch) => {
      setState((prev) => {
        const name = userPatch.name ?? prev.user.name
        const initials = name
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((n) => n[0].toUpperCase())
          .join('') || 'U'
        return {
          ...prev,
          user: { ...prev.user, ...userPatch, avatarInitials: initials },
        }
      })
      showToast('Profile updated')
    },
    [showToast]
  )

  const syncAccount = useCallback(
    async (platform, customHandle) => {
      setSyncing((prev) => ({ ...prev, [platform]: true }))
      try {
        const current = state.accounts[platform]
        const handle = customHandle ?? current.handle
        const result =
          platform === 'leetcode'
            ? await syncLeetCodeAccount(handle, handle === current.handle ? current.stats : null)
            : await syncCodeforcesAccount(handle, handle === current.handle ? current.stats : null)

        setState((prev) => ({
          ...prev,
          accounts: {
            ...prev.accounts,
            [platform]: {
              handle: result.handle,
              connected: result.connected,
              lastSyncedAt: result.lastSyncedAt,
              stats: result.stats,
            },
          },
          activityLog:
            result.deltaSolved > 0
              ? recordTodayActivity(prev.activityLog, Math.min(result.deltaSolved, 2))
              : prev.activityLog,
        }))

        const label = platform === 'leetcode' ? 'LeetCode' : 'Codeforces'
        showToast(
          result.deltaSolved > 0
            ? `Synced ${label} (@${result.handle}) · +${result.deltaSolved} new (mock)`
            : `Connected ${label} (@${result.handle}) in mock mode`
        )
        return result
      } catch (err) {
        showToast(err.message || 'Sync failed', 'error')
        return null
      } finally {
        setSyncing((prev) => ({ ...prev, [platform]: false }))
      }
    },
    [recordTodayActivity, showToast, state.accounts]
  )

  const disconnectAccount = useCallback(
    (platform) => {
      setState((prev) => ({
        ...prev,
        accounts: {
          ...prev.accounts,
          [platform]: {
            ...prev.accounts[platform],
            connected: false,
          },
        },
      }))
      showToast(`${platform === 'leetcode' ? 'LeetCode' : 'Codeforces'} disconnected`, 'info')
    },
    [showToast]
  )

  const updatePreferences = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }))
  }, [])

  const importState = useCallback(
    (rawData) => {
      if (!rawData || !Array.isArray(rawData.problems)) {
        showToast('Invalid backup JSON file', 'error')
        return false
      }
      setState({
        ...initialSeedState,
        ...rawData,
        user: { ...initialSeedState.user, ...(rawData.user || {}) },
        accounts: {
          leetcode: { ...initialSeedState.accounts.leetcode, ...(rawData.accounts?.leetcode || {}) },
          codeforces: { ...initialSeedState.accounts.codeforces, ...(rawData.accounts?.codeforces || {}) },
        },
        preferences: { ...initialSeedState.preferences, ...(rawData.preferences || {}) },
      })
      showToast('Backup imported successfully')
      return true
    },
    [showToast]
  )

  const resetDemoData = useCallback(() => {
    clearState()
    setState(initialSeedState)
    showToast('Demo data restored', 'info')
  }, [showToast])

  const metrics = useMemo(() => computeDashboardMetrics(state), [state])

  const value = useMemo(
    () => ({
      state,
      metrics,
      toasts,
      syncing,
      showToast,
      dismissToast,
      addProblem,
      updateProblem,
      deleteProblem,
      toggleStar,
      saveNote,
      clearNote,
      reviewProblem,
      scheduleProblem,
      resetRevision,
      addContest,
      deleteContest,
      addGoal,
      updateGoal,
      deleteGoal,
      updateUserProfile,
      syncAccount,
      disconnectAccount,
      updatePreferences,
      importState,
      resetDemoData,
    }),
    [
      state,
      metrics,
      toasts,
      syncing,
      showToast,
      dismissToast,
      addProblem,
      updateProblem,
      deleteProblem,
      toggleStar,
      saveNote,
      clearNote,
      reviewProblem,
      scheduleProblem,
      resetRevision,
      addContest,
      deleteContest,
      addGoal,
      updateGoal,
      deleteGoal,
      updateUserProfile,
      syncAccount,
      disconnectAccount,
      updatePreferences,
      importState,
      resetDemoData,
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
