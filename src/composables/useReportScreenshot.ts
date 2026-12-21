import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

import { describePortalError } from '@/api/errorMessages'
import { isUnauthorizedError } from '@/api/errors'
import type { PortalApi } from '@/api/types'

export type ScreenshotState = 'loading' | 'ready' | 'error'

export interface UseReportScreenshotOptions {
  onUnauthorized?: () => void
}

export interface UseReportScreenshotResult {
  state: Ref<ScreenshotState>
  objectUrl: Ref<string | null>
  errorMessage: Ref<string | null>
  reload: () => Promise<void>
}

export function useReportScreenshot(
  api: PortalApi,
  projectCode: string,
  reportId: number | null,
  options: UseReportScreenshotOptions = {},
): UseReportScreenshotResult {
  const state = ref<ScreenshotState>(reportId === null ? 'error' : 'loading')
  const objectUrl = ref<string | null>(null)
  const errorMessage = ref<string | null>(null)
  let latestRequest = 0
  let activeObjectUrl: string | null = null

  function releaseObjectUrl(): void {
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl)
      activeObjectUrl = null
    }
  }

  async function load(): Promise<void> {
    if (reportId === null) return
    const requestId = ++latestRequest
    state.value = 'loading'
    errorMessage.value = null
    try {
      const blob = await api.getReportScreenshot(projectCode, reportId)
      if (requestId !== latestRequest) return
      releaseObjectUrl()
      const nextUrl = URL.createObjectURL(blob)
      activeObjectUrl = nextUrl
      objectUrl.value = nextUrl
      state.value = 'ready'
    } catch (error) {
      if (requestId !== latestRequest) return
      if (isUnauthorizedError(error)) {
        options.onUnauthorized?.()
        return
      }
      releaseObjectUrl()
      objectUrl.value = null
      errorMessage.value = describePortalError(error, 'screenshot')
      state.value = 'error'
    }
  }

  onMounted(() => {
    if (reportId !== null) {
      void load()
    }
  })

  onBeforeUnmount(() => {
    latestRequest += 1
    releaseObjectUrl()
    objectUrl.value = null
  })

  return { state, objectUrl, errorMessage, reload: load }
}
