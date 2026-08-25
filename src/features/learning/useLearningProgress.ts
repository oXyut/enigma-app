import { useCallback, useState } from 'react'

import type { MissionId, TutorialId } from '../../content'

export interface LearningProgress {
  readonly version: 1
  readonly completedTutorialIds: readonly TutorialId[]
  readonly completedMissionIds: readonly MissionId[]
}

export interface LearningProgressController {
  readonly progress: LearningProgress
  readonly completeTutorial: (id: TutorialId) => void
  readonly completeMission: (id: MissionId) => void
  readonly resetProgress: () => void
}

export const LEARNING_PROGRESS_STORAGE_KEY = 'enigma-learning-progress'

export const EMPTY_LEARNING_PROGRESS: LearningProgress = {
  version: 1,
  completedTutorialIds: [],
  completedMissionIds: [],
}

const TUTORIAL_IDS: readonly TutorialId[] = [
  'parts-and-settings',
  'single-letter-path',
  'reflector-and-return',
  'rotor-stepping',
  'reciprocity',
  'free-experiment',
]

const MISSION_IDS: readonly MissionId[] = ['basic-order', 'plugboard', 'ring-double-step']

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const validIds = <T extends string>(value: unknown, allowed: readonly T[]): T[] => {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((id): id is T => typeof id === 'string' && allowed.includes(id as T)))]
}

export const parseLearningProgress = (serialized: string | null): LearningProgress => {
  if (!serialized) return EMPTY_LEARNING_PROGRESS

  try {
    const value: unknown = JSON.parse(serialized)
    if (!isRecord(value) || value.version !== 1) return EMPTY_LEARNING_PROGRESS

    return {
      version: 1,
      completedTutorialIds: validIds(value.completedTutorialIds, TUTORIAL_IDS),
      completedMissionIds: validIds(value.completedMissionIds, MISSION_IDS),
    }
  } catch {
    return EMPTY_LEARNING_PROGRESS
  }
}

const readProgress = (storage: Storage | undefined, storageKey: string): LearningProgress => {
  if (!storage) return EMPTY_LEARNING_PROGRESS
  try {
    return parseLearningProgress(storage.getItem(storageKey))
  } catch {
    return EMPTY_LEARNING_PROGRESS
  }
}

const saveProgress = (
  storage: Storage | undefined,
  storageKey: string,
  progress: LearningProgress,
): void => {
  try {
    storage?.setItem(storageKey, JSON.stringify(progress))
  } catch {
    // Learning stays usable when storage is unavailable or full.
  }
}

const getBrowserStorage = (): Storage | undefined => {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    return undefined
  }
}

export const useLearningProgress = (
  storageKey = LEARNING_PROGRESS_STORAGE_KEY,
  storage: Storage | undefined = getBrowserStorage(),
): LearningProgressController => {
  const [progress, setProgress] = useState<LearningProgress>(() => readProgress(storage, storageKey))

  const updateProgress = useCallback((update: (current: LearningProgress) => LearningProgress) => {
    setProgress((current) => {
      const next = update(current)
      saveProgress(storage, storageKey, next)
      return next
    })
  }, [storage, storageKey])

  const completeTutorial = useCallback((id: TutorialId) => {
    updateProgress((current) => current.completedTutorialIds.includes(id)
      ? current
      : { ...current, completedTutorialIds: [...current.completedTutorialIds, id] })
  }, [updateProgress])

  const completeMission = useCallback((id: MissionId) => {
    updateProgress((current) => current.completedMissionIds.includes(id)
      ? current
      : { ...current, completedMissionIds: [...current.completedMissionIds, id] })
  }, [updateProgress])

  const resetProgress = useCallback(() => {
    updateProgress(() => EMPTY_LEARNING_PROGRESS)
  }, [updateProgress])

  return { progress, completeTutorial, completeMission, resetProgress }
}

