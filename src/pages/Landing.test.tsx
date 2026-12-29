// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Landing } from './Landing'

afterEach(cleanup)

const callbacks = () => ({
  onEnter: vi.fn(),
  onContinueRegistration: vi.fn(),
  onPreviewApproved: vi.fn(),
})

describe('Gateway', () => {
  it('keeps sign-in explicitly disconnected and supports showing the password', async () => {
    const user = userEvent.setup()
    const props = callbacks()
    render(<Landing {...props} />)

    const password = screen.getByLabelText('Password')
    expect(password.getAttribute('type')).toBe('password')

    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password.getAttribute('type')).toBe('text')

    await user.type(screen.getByLabelText('Email address'), 'student@example.com')
    await user.type(password, 'example-password')
    await user.click(
      within(screen.getByRole('form', { name: 'Member sign in' })).getByRole(
        'button',
        { name: 'ENTER HAWKINS' },
      ),
    )

    expect(screen.getByRole('alert').textContent).toContain('not connected')
  })

  it('validates registration and begins the frontend onboarding flow', async () => {
    const user = userEvent.setup()
    const props = callbacks()
    render(<Landing {...props} />)

    await user.click(screen.getByRole('button', { name: 'Register' }))
    await user.type(screen.getByLabelText('Full name'), 'Alex Student')
    await user.type(screen.getByLabelText('Username'), 'alexstudent')
    await user.type(screen.getByLabelText('Email address'), 'alex@example.com')
    await user.type(screen.getByLabelText('Password'), 'example-password')
    await user.type(screen.getByPlaceholderText('e.g. 1KN23EC024'), '1KN23EC024')
    await user.type(screen.getByLabelText('Branch'), 'Electronics')
    await user.selectOptions(screen.getByLabelText('Current semester'), '3')
    await user.click(screen.getByRole('button', { name: /CONTINUE TO VIBE CHECK/ }))

    expect(props.onContinueRegistration).toHaveBeenCalledOnce()
  })

  it('retains the mock member preview and exposes a separate approved demo preview', async () => {
    const user = userEvent.setup()
    const props = callbacks()
    render(<Landing {...props} />)

    await user.click(screen.getByRole('button', { name: /Member preview/ }))
    expect(props.onEnter).toHaveBeenCalledOnce()

    const previewButton = screen.getByRole('button', {
      name: /Development demo: Preview Approved Welcome/,
    })
    expect(previewButton.parentElement?.parentElement?.tagName).toBe('HEADER')
    await user.click(previewButton)
    expect(props.onPreviewApproved).toHaveBeenCalledOnce()
    expect(previewButton.getAttribute('aria-label')).toContain('Development demo')
  })
})
