import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import {
  EMPTY_LEARNING_PROGRESS,
  LEARNING_PROGRESS_STORAGE_KEY,
  parseLearningProgress,
  useLearningProgress,
} from './useLearningProgress'

describe('useLearningProgress', () => {
  beforeEach(() => localStorage.clear())

  it('教材とミッションの完了だけを保存して復元する', () => {
    const { result, unmount } = renderHook(() => useLearningProgress())

    act(() => {
      result.current.completeTutorial('parts-and-settings')
      result.current.completeMission('basic-order')
    })

    expect(result.current.progress.completedTutorialIds).toEqual(['parts-and-settings'])
    expect(result.current.progress.completedMissionIds).toEqual(['basic-order'])
    expect(JSON.parse(localStorage.getItem(LEARNING_PROGRESS_STORAGE_KEY)!)).toEqual({
      version: 1,
      completedTutorialIds: ['parts-and-settings'],
      completedMissionIds: ['basic-order'],
    })

    unmount()
    const restored = renderHook(() => useLearningProgress())
    expect(restored.result.current.progress.completedTutorialIds).toEqual(['parts-and-settings'])
    expect(restored.result.current.progress.completedMissionIds).toEqual(['basic-order'])
  })

  it('破損・未知バージョン・未知IDを安全に扱う', () => {
    expect(parseLearningProgress('{broken')).toEqual(EMPTY_LEARNING_PROGRESS)
    expect(parseLearningProgress('{"version":2}')).toEqual(EMPTY_LEARNING_PROGRESS)
    expect(parseLearningProgress(JSON.stringify({
      version: 1,
      completedTutorialIds: ['parts-and-settings', 'unknown'],
      completedMissionIds: ['basic-order', 'unknown'],
    }))).toEqual({
      version: 1,
      completedTutorialIds: ['parts-and-settings'],
      completedMissionIds: ['basic-order'],
    })
  })

  it('進捗を明示的にリセットする', () => {
    const { result } = renderHook(() => useLearningProgress())
    act(() => result.current.completeTutorial('parts-and-settings'))
    act(() => result.current.resetProgress())
    expect(result.current.progress).toEqual(EMPTY_LEARNING_PROGRESS)
  })
})

