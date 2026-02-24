import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { StatusDot } from './StatusDot'

describe('StatusDot', () => {
  it('shows green dot when reachable', () => {
    render(<StatusDot reachable={true} />)
    expect(screen.getByTestId('status-dot')).toHaveClass('bg-green-400')
  })

  it('shows red dot when not reachable', () => {
    render(<StatusDot reachable={false} />)
    expect(screen.getByTestId('status-dot')).toHaveClass('bg-red-400')
  })

  it('shows grey dot when status unknown (null)', () => {
    render(<StatusDot reachable={null} />)
    expect(screen.getByTestId('status-dot')).toHaveClass('bg-gray-500')
  })
})
