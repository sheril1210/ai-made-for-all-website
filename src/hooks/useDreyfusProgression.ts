/**
 * useDreyfusProgression Hook
 * Story 6.2: Dreyfus Progression Tracker & Dashboard Visualization
 */

'use client'

import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import {
  getUserDreyfusProgression,
  getProgressionMetrics,
  getAllStageRequirements,
} from '@/lib/services/dreyfus-service'
import type {
  DreyfusProgression,
  ProgressionMetrics,
  DreyfusStageRequirements,
} from '@/types/dreyfus'

export interface UseDreyfusProgressionState {
  progression: DreyfusProgression | null
  metrics: ProgressionMetrics | null
  stageRequirements: DreyfusStageRequirements[]
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

export function useDreyfusProgression(): UseDreyfusProgressionState {
  const { user, loading: authLoading } = useAuth()
  const [progression, setProgression] = useState<DreyfusProgression | null>(null)
  const [metrics, setMetrics] = useState<ProgressionMetrics | null>(null)
  const [stageRequirements, setStageRequirements] = useState<
    DreyfusStageRequirements[]
  >([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchData = async () => {
    if (!user) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const [prog, reqs] = await Promise.all([
        getUserDreyfusProgression(user.id),
        getAllStageRequirements(),
      ])

      setProgression(prog)
      setStageRequirements(reqs)

      if (prog) {
        const progressionMetrics = await getProgressionMetrics(user.id)
        setMetrics(progressionMetrics)
      }
    } catch (err) {
      setError(
        err instanceof Error ? err : new Error('Failed to fetch progression data')
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!authLoading && user) {
      fetchData()
    }
  }, [user?.id, authLoading])

  const refetch = async () => {
    if (user) {
      await fetchData()
    }
  }

  return {
    progression,
    metrics,
    stageRequirements,
    loading: loading || authLoading,
    error,
    refetch,
  }
}
