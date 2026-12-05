import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CopyButton } from './CopyButton'

function mockClipboard(writeText: ReturnType<typeof vi.fn>) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
}

describe('CopyButton', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('shows the company label and the confirmation number', () => {
    render(<CopyButton label="United confirmation" value="H7K2PL" />)

    expect(screen.getByText('United confirmation')).toBeInTheDocument()
    expect(screen.getByText('H7K2PL')).toBeInTheDocument()
  })

  it('exposes the copied state after a successful clipboard write', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    mockClipboard(writeText)

    render(<CopyButton label="United confirmation" value="H7K2PL" />)
    await user.click(screen.getByRole('button', { name: 'Copy United confirmation: H7K2PL' }))

    expect(writeText).toHaveBeenCalledWith('H7K2PL')
    expect(screen.getByRole('button', { name: 'United confirmation copied' })).toBeInTheDocument()
  })

  it('does not claim the value was copied when both attempts fail', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockRejectedValue(new Error('clipboard denied'))
    mockClipboard(writeText)
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: vi.fn().mockReturnValue(false),
    })

    render(<CopyButton label="United confirmation" value="H7K2PL" />)
    await user.click(screen.getByRole('button', { name: 'Copy United confirmation: H7K2PL' }))

    expect(writeText).toHaveBeenCalledWith('H7K2PL')
    expect(screen.queryByRole('button', { name: 'United confirmation copied' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy United confirmation: H7K2PL' })).toBeInTheDocument()
  })
})
