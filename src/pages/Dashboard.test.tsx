// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Dashboard } from './Dashboard'

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

describe('Dashboard navigation', () => {
  it('exposes exactly four primary destinations and leaves the preview', async () => {
    const user = userEvent.setup()
    const onLeave = vi.fn()
    render(<Dashboard onLeave={onLeave} />)

    expect(await screen.findByRole('heading', { name: 'The Night Feed' })).toBeTruthy()
    const navigation = screen.getByRole('navigation', { name: 'Main' })
    expect(navigation.querySelectorAll('button')).toHaveLength(4)

    await user.click(screen.getByRole('button', { name: 'Search' }))
    expect(screen.getByRole('heading', { name: 'Find your signal.' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Create' }))
    expect(screen.getByRole('heading', { name: 'Share something.' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Profile' }))
    expect(await screen.findByText('DEMO · NOT VERIFIED')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Exit preview' }))
    expect(onLeave).toHaveBeenCalledOnce()
  })
})

describe('Home feed', () => {
  it('shows followed students only and keeps newest sample posts first', async () => {
    render(<Dashboard onLeave={vi.fn()} />)
    expect(await screen.findByText('Mira Chen')).toBeTruthy()
    expect(screen.getByText('Priya Desai')).toBeTruthy()
    expect(screen.queryByText('Jonah Hale')).toBeNull()
  })

  it('toggles a post like for this session', async () => {
    const user = userEvent.setup()
    render(<Dashboard onLeave={vi.fn()} />)

    const likeButton = await screen.findByRole('button', { name: 'Send signal · 48' })
    await user.click(likeButton)

    const likedButton = screen.getByRole('button', { name: 'Signal sent · 49' })
    expect(likedButton.getAttribute('aria-pressed')).toBe('true')

    await user.click(likedButton)
    expect(screen.getByRole('button', { name: 'Send signal · 48' }).getAttribute('aria-pressed')).toBe('false')
  })
})

describe('Search', () => {
  it('offers the six fixed categories and interactive results', async () => {
    const user = userEvent.setup()
    render(<Dashboard onLeave={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Search' }))

    for (const category of [
      'Lost & Found',
      'Find Students',
      'Campus Events',
      'Announcements',
      'Trending Posts',
      'Campus Moments',
    ]) {
      expect(screen.getByRole('button', { name: new RegExp(category) })).toBeTruthy()
    }

    await user.click(screen.getByRole('button', { name: /Campus Events/ }))
    expect(await screen.findByRole('heading', { name: 'Arcade Night in the Rec Pit' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /All categories/ }))
    await user.type(screen.getByRole('searchbox', { name: 'Search Hawkins' }), 'observatory')
    expect(screen.getByText('Matching signals')).toBeTruthy()
    expect(screen.getByRole('button', { name: /Observatory Watch/ })).toBeTruthy()
  })
})

describe('Create and profile', () => {
  it('adds a post to local preview data and shows it on the sample profile', async () => {
    const user = userEvent.setup()
    render(<Dashboard onLeave={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Create' }))
    await user.type(screen.getByLabelText('Your message'), 'A local test transmission.')
    await user.click(screen.getByRole('button', { name: /Send signal/ }))

    expect(await screen.findByText(/Signal added to this local preview/)).toBeTruthy()
    expect(screen.getByText(/not saved to a server/i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Profile' }))
    expect(await screen.findByText('A local test transmission.')).toBeTruthy()
  })

  it('edits profile fields locally and opens the messages preview', async () => {
    const user = userEvent.setup()
    render(<Dashboard onLeave={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Profile' }))
    await screen.findByText('DEMO · NOT VERIFIED')

    await user.click(screen.getByRole('button', { name: 'Edit profile' }))
    await user.clear(screen.getByLabelText('Display name'))
    await user.type(screen.getByLabelText('Display name'), 'Preview Person')
    await user.click(screen.getByRole('button', { name: 'Save locally' }))
    expect(screen.getByRole('heading', { name: 'Preview Person' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Open messages preview' }))
    expect(screen.getByRole('dialog', { name: /Messages/ })).toBeTruthy()
    expect(screen.getByText(/Messaging is not connected to a backend/)).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Close messages' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('previews, applies, cancels and removes a local profile picture', async () => {
    const user = userEvent.setup()
    render(<Dashboard onLeave={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Profile' }))
    const pictureInput = await screen.findByLabelText('Profile picture')
    const picture = new File(['image data'], 'portrait.webp', { type: 'image/webp' })

    await user.upload(pictureInput, picture)
    expect(await screen.findByText(/Preview ready/)).toBeTruthy()
    expect(document.querySelector('.profile-avatar img')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByText(/Preview ready/)).toBeNull()

    await user.upload(pictureInput, picture)
    await user.click(await screen.findByRole('button', { name: 'Apply' }))
    expect(await screen.findByText(/saved in this browser only/)).toBeTruthy()
    expect(document.querySelector('.profile-avatar img')).toBeTruthy()
    expect(window.localStorage.getItem('hawkins-profile-picture-preview')).toContain('data:image/webp')

    cleanup()
    render(<Dashboard onLeave={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Profile' }))
    expect(await screen.findByText('Change Picture')).toBeTruthy()
    expect(document.querySelector('.profile-avatar img')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Remove Picture' }))
    expect(await screen.findByText(/Picture removed from this local preview/)).toBeTruthy()
    expect(document.querySelector('.profile-avatar img')).toBeNull()
    expect(window.localStorage.getItem('hawkins-profile-picture-preview')).toBeNull()
  })

  it('rejects unsupported and oversized profile pictures', async () => {
    const user = userEvent.setup({ applyAccept: false })
    render(<Dashboard onLeave={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Profile' }))
    const pictureInput = await screen.findByLabelText('Profile picture')

    await user.upload(pictureInput, new File(['not an image'], 'portrait.gif', { type: 'image/gif' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Choose a JPG, JPEG, PNG, or WebP image.')

    const oversizedImage = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' })
    await user.upload(pictureInput, oversizedImage)
    expect((await screen.findByRole('alert')).textContent).toContain('The profile picture must be 5 MB or smaller.')
  })

  it('uses the current profile picture in student results and outgoing messages', async () => {
    const user = userEvent.setup()
    render(<Dashboard onLeave={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Profile' }))
    const pictureInput = await screen.findByLabelText('Profile picture')
    await user.upload(pictureInput, new File(['image data'], 'portrait.jpg', { type: 'image/jpeg' }))
    await user.click(await screen.findByRole('button', { name: 'Apply' }))

    await user.click(screen.getByRole('button', { name: 'Search' }))
    await user.click(screen.getByRole('button', { name: /Find Students/ }))
    await user.type(screen.getByRole('searchbox', { name: 'Search Hawkins' }), 'Sample Member')
    const studentHeading = await screen.findByRole('heading', { name: 'Sample Member' })
    const studentImage = studentHeading.closest('.person-card')?.querySelector('.avatar img')
    expect(studentImage).toBeTruthy()
    expect(studentImage?.getAttribute('src')).toContain('data:image/jpeg')

    await user.click(screen.getByRole('button', { name: 'Open messages preview' }))
    await user.click(screen.getByRole('button', { name: /The signal check starts at nine/ }))
    expect(document.querySelector('.message-row.outgoing .avatar img')).toBeTruthy()
  })
})

describe('Student clubs', () => {
  it('shows the eight clubs and supports local join, detail and leave interactions', async () => {
    const user = userEvent.setup()
    render(<Dashboard onLeave={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Search' }))

    for (const clubName of [
      'Literature Club',
      'Photography Club',
      'Music Club',
      'Coding Club',
      'Astronomy Club',
      'Drama Club',
      'Debate Club',
      'Dance Club',
    ]) {
      expect(screen.getByRole('heading', { name: clubName })).toBeTruthy()
    }

    await user.click(screen.getAllByRole('button', { name: /View Club/ })[0])
    expect(screen.getByRole('heading', { name: 'Literature Club' })).toBeTruthy()
    expect(screen.getByText('24 sample members')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Join Club' }))
    expect(await screen.findByText('You are a member in this preview')).toBeTruthy()
    expect(screen.getByText('25 sample members')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Leave Club' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Leave Club' }))
    expect(await screen.findByText('Not a member yet')).toBeTruthy()
    expect(screen.getByText('24 sample members')).toBeTruthy()
  })
})
