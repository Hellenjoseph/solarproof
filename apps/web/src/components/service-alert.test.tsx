import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ServiceAlert } from '@/components/service-alert'

vi.mock('@/hooks/use-service-health', () => ({
  useServiceHealth: vi.fn(),
}))
import { useServiceHealth } from '@/hooks/use-service-health'

describe('ServiceAlert', () => {
  it('renders nothing when all services are healthy', () => {
    vi.mocked(useServiceHealth).mockReturnValue({
      hasIssues: false,
      degradedServices: [],
      data: { status: 'ok', ts: Date.now(), checks: {} as never },
      isLoading: false,
      refetch: vi.fn(),
    })
    const { container } = render(<ServiceAlert />)
    expect(container.firstChild).toBeNull()
  })

  it('renders nothing while loading', () => {
    vi.mocked(useServiceHealth).mockReturnValue({
      hasIssues: false,
      degradedServices: [],
      data: undefined,
      isLoading: true,
      refetch: vi.fn(),
    })
    const { container } = render(<ServiceAlert />)
    expect(container.firstChild).toBeNull()
  })

  it('shows degraded banner with affected service names', () => {
    vi.mocked(useServiceHealth).mockReturnValue({
      hasIssues: true,
      degradedServices: ['Database (Supabase)', 'Stellar RPC'],
      data: { status: 'degraded', ts: Date.now(), checks: {} as never },
      isLoading: false,
      refetch: vi.fn(),
    })
    render(<ServiceAlert />)
    expect(screen.getByRole('alert')).toBeTruthy()
    expect(screen.getByText(/degraded performance/i)).toBeTruthy()
    expect(screen.getByText(/Database \(Supabase\), Stellar RPC/)).toBeTruthy()
  })

  it('shows error banner for full outage', () => {
    vi.mocked(useServiceHealth).mockReturnValue({
      hasIssues: true,
      degradedServices: ['Database (Supabase)'],
      data: { status: 'error', ts: Date.now(), checks: {} as never },
      isLoading: false,
      refetch: vi.fn(),
    })
    render(<ServiceAlert />)
    expect(screen.getByText(/currently unavailable/i)).toBeTruthy()
  })

  it('does not expose raw error details to the user', () => {
    vi.mocked(useServiceHealth).mockReturnValue({
      hasIssues: true,
      degradedServices: ['Database (Supabase)'],
      data: { status: 'error', ts: Date.now(), checks: {} as never },
      isLoading: false,
      refetch: vi.fn(),
    })
    render(<ServiceAlert />)
    const alert = screen.getByRole('alert')
    expect(alert.textContent).not.toMatch(/Error:|stack|at Object|at Module/)
  })
})
