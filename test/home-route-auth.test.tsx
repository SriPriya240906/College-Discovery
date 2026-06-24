/**
 * Home Route Authentication Logic Test
 * Tests for Task 3.2 - Fix home route authentication logic
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import Home from '../app/page'

// Mock fetch for API calls
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock Next.js router
const mockPush = vi.fn()
const mockRouter = {
  push: mockPush,
  replace: vi.fn(),
  prefetch: vi.fn(),
}

vi.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
}))

// Mock window.location
Object.defineProperty(window, 'location', {
  value: {
    href: '',
  },
  writable: true,
})

describe('Home Route Authentication Logic - Task 3.2', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.location.href = ''
    mockPush.mockClear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should redirect authenticated users to dashboard', async () => {
    // Mock successful authentication
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'John Doe', email: 'john@example.com' }),
    })

    render(<Home />)

    // Wait for the authentication check and redirect
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/me')
      expect(mockPush).toHaveBeenCalledWith('/dashboard')
    })

    // Should show redirecting message instead of login/signup
    expect(screen.getByText('Redirecting to dashboard...')).toBeInTheDocument()
    expect(screen.queryByText('Login')).not.toBeInTheDocument()
    expect(screen.queryByText('Signup')).not.toBeInTheDocument()
  })

  it('should show login/signup page for unauthenticated users', async () => {
    // Mock failed authentication (401)
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
    })

    render(<Home />)

    // Wait for the authentication check to complete
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/me')
    })

    // Should NOT redirect and should show login/signup
    expect(mockPush).not.toHaveBeenCalled()
    expect(screen.getByText('College Discovery Platform')).toBeInTheDocument()
    expect(screen.getByText('Login')).toBeInTheDocument()
    expect(screen.getByText('Signup')).toBeInTheDocument()
    expect(screen.getByText('Find and compare colleges easily')).toBeInTheDocument()
  })

  it('should handle authentication check errors gracefully', async () => {
    // Mock network error
    mockFetch.mockRejectedValueOnce(new Error('Network error'))

    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    render(<Home />)

    // Wait for the error handling
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/me')
      expect(consoleErrorSpy).toHaveBeenCalledWith('Authentication check failed:', expect.any(Error))
    })

    // Should show login/signup page on error
    expect(mockPush).not.toHaveBeenCalled()
    expect(screen.getByText('College Discovery Platform')).toBeInTheDocument()
    expect(screen.getByText('Login')).toBeInTheDocument()
    expect(screen.getByText('Signup')).toBeInTheDocument()

    consoleErrorSpy.mockRestore()
  })

  it('should show loading state initially', () => {
    // Mock slow authentication check
    mockFetch.mockImplementationOnce(() => new Promise(() => {})) // Never resolves

    render(<Home />)

    // Should show loading state while authentication is being checked
    expect(screen.getByText('Loading...')).toBeInTheDocument()
    expect(screen.queryByText('College Discovery Platform')).not.toBeInTheDocument()
    expect(screen.queryByText('Login')).not.toBeInTheDocument()
  })

  it('should listen for auth-change events and re-check authentication', async () => {
    // Initial unauthenticated state
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
    })

    const addEventListenerSpy = vi.spyOn(window, 'addEventListener')

    render(<Home />)

    await waitFor(() => {
      expect(screen.getByText('Login')).toBeInTheDocument()
    })

    // Verify event listener was added
    expect(addEventListenerSpy).toHaveBeenCalledWith('auth-change', expect.any(Function))

    // Now simulate authentication change event
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'John Doe', email: 'john@example.com' }),
    })

    // Dispatch auth-change event
    window.dispatchEvent(new CustomEvent('auth-change'))

    // Should trigger authentication check and redirect
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(2)
      expect(mockPush).toHaveBeenCalledWith('/dashboard')
    })
  })

  it('should clean up event listener on unmount', () => {
    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener')
    
    const { unmount } = render(<Home />)
    
    unmount()
    
    expect(removeEventListenerSpy).toHaveBeenCalledWith('auth-change', expect.any(Function))
  })

  it('should preserve styling and layout for unauthenticated users', async () => {
    // Mock unauthenticated state
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
    })

    const { container } = render(<Home />)

    await waitFor(() => {
      expect(screen.getByText('College Discovery Platform')).toBeInTheDocument()
    })

    // Verify preserved styling classes
    expect(container.querySelector('.min-h-screen')).toBeInTheDocument()
    expect(container.querySelector('.bg-black')).toBeInTheDocument()
    expect(container.querySelector('.text-white')).toBeInTheDocument()
    expect(container.querySelector('.text-6xl')).toBeInTheDocument()
    expect(container.querySelector('.font-bold')).toBeInTheDocument()
    expect(container.querySelector('.text-gray-400')).toBeInTheDocument()
  })
})