'use client'

import { useQuery } from '@tanstack/react-query'

export type ServiceStatus = 'ok' | 'degraded' | 'error'

export interface ServiceCheckResult {
  status: ServiceStatus
  latency_ms: number
  error?: string
}

export interface HealthData {
  status: ServiceStatus
  ts: number
  checks: {
    database: ServiceCheckResult
    stellar_rpc: ServiceCheckResult
    redis_upstash: ServiceCheckResult
    redis_bull: ServiceCheckResult
  }
}

export interface ServiceHealthResult {
  data: HealthData | undefined
  isLoading: boolean
  /** True when at least one service is in error or degraded state */
  hasIssues: boolean
  /** Services currently in error or degraded state */
  degradedServices: string[]
  refetch: () => void
}

const SERVICE_LABELS: Record<string, string> = {
  database: 'Database (Supabase)',
  stellar_rpc: 'Stellar RPC',
  redis_upstash: 'Redis (Upstash)',
  redis_bull: 'Redis (Bull queue)',
}

export function useServiceHealth(refetchIntervalMs = 30_000): ServiceHealthResult {
  const { data, isLoading, refetch } = useQuery<HealthData>({
    queryKey: ['service-health'],
    queryFn: async () => {
      const res = await fetch('/api/health')
      return res.json()
    },
    refetchInterval: refetchIntervalMs,
    staleTime: 10_000,
  })

  const degradedServices = data
    ? Object.entries(data.checks)
        .filter(([, check]) => check.status !== 'ok')
        .map(([key]) => SERVICE_LABELS[key] ?? key)
    : []

  return {
    data,
    isLoading,
    hasIssues: degradedServices.length > 0,
    degradedServices,
    refetch,
  }
}
