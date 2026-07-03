'use client'

import { AlertTriangle, RefreshCw, ServerCrash } from 'lucide-react'
import { useServiceHealth } from '@/hooks/use-service-health'

/**
 * ServiceAlert — displays a non-blocking banner when one or more backend
 * services (Supabase, Stellar, Redis) are unavailable or degraded.
 *
 * Shows nothing when all services are healthy.
 * Never exposes raw stack traces or internal error details to the user.
 */
export function ServiceAlert() {
  const { hasIssues, degradedServices, data, isLoading, refetch } = useServiceHealth()

  if (isLoading || !hasIssues) return null

  const isFullOutage = data?.status === 'error'

  return (
    <div
      role="alert"
      aria-live="polite"
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
        isFullOutage
          ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300'
          : 'border-yellow-200 bg-yellow-50 text-yellow-800 dark:border-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-300'
      }`}
    >
      {isFullOutage ? (
        <ServerCrash className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      ) : (
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      )}
      <div className="flex-1">
        <p className="font-semibold">
          {isFullOutage
            ? 'One or more services are currently unavailable'
            : 'Some services are experiencing degraded performance'}
        </p>
        <p className="mt-0.5 text-xs opacity-80">
          Affected: {degradedServices.join(', ')}
        </p>
        <p className="mt-1 text-xs opacity-70">
          {isFullOutage
            ? 'Some features may not work. Please try again shortly or contact support if the problem persists.'
            : 'Operations may be slower than usual. No action required — we are monitoring the situation.'}
        </p>
      </div>
      <button
        type="button"
        onClick={() => refetch()}
        aria-label="Retry health check"
        className="shrink-0 rounded-md p-1.5 opacity-70 transition hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-current focus:ring-offset-1"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}
