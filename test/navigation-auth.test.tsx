/**
 * Navigation Authentication State Test
 * Tests for Task 3.1 - Fix Navigation component authentication state management
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import Navigation from '../components/Navigation'

// Mock fetch for API calls
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock window.location
Object.defineProperty(window, 'location', {
  value: {
    href: '',
  },
  writable: true,
})

describe('Navigation Authentication State Management - Task 3.1', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.location.href = ''
    
    // Reset event listeners
    const events = ['auth-change', 'storage', 'focus']
    events.forEach(event => {
      window.removeEventListener(event, vi.fn())
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should add event listeners for authentication state changes', async () => {
    // Mock successful authentication
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'John Doe', email: 'john@example.com' }),
    })

    const addEventListenerSpy = vi.spyOn(window, 'addEventListener')
    
    render(<Navigation />)

    // Wait for initial auth check
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/me')
    })

    // Verify event listeners were added
    expect(addEventListenerSpy).toHaveBeenCalledWith('auth-change', expect.any(Function))
    expect(addEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function))
    expect(addEventListenerSpy).toHaveBeenCalledWith('focus', expect.any(Function))
  })

  it('should respond to custom auth-change events by refreshing user state', async () => {
    // Initial unauthenticated state
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
    })

    render(<Navigation />)

    await waitFor(() => {
      expect(screen.getByText('Login')).toBeInTheDocument()
    })

    // Now mock authenticated state for the event-triggered refresh
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'John Doe', email: 'john@example.com' }),
    })

    // Dispatch custom auth-change event
    window.dispatchEvent(new CustomEvent('auth-change'))

    // Wait for the auth state to refresh
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(2)
      expect(screen.getByText('Logout')).toBeInTheDocument()
    })
  })

  it('should clear user state immediately on logout and redirect to login', async () => {
    // Start with authenticated user
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'John Doe', email: 'john@example.com' }),
    })

    render(<Navigation />)

    await waitFor(() => {
      expect(screen.getByText('Logout')).toBeInTheDocument()
    })

    // Mock successful logout API call
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    })

    const dispatchEventSpy = vi.spyOn(window, 'dispatchEvent')

    // Click logout button
    const logoutButton = screen.getByText('Logout')
    fireEvent.click(logoutButton)

    // Verify logout API was called
    await waitFor(() => {
      expect(mockFetch).toHaveBeenLastCalledWith('/api/auth/logout', {
        method: 'POST',
      })
    })

    // Verify custom event was dispatched
    expect(dispatchEventSpy).toHaveBeenCalledWith(expect.any(CustomEvent))

    // Verify redirect to login page
    expect(window.location.href).toBe('/login')
  })

  it('should handle logout errors gracefully', async () => {
    // Start with authenticated user
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'John Doe', email: 'john@example.com' }),
    })

    render(<Navigation />)

    await waitFor(() => {
      expect(screen.getByText('Logout')).toBeInTheDocument()
    })

    // Mock logout API error
    mockFetch.mockRejectedValueOnce(new Error('Network error'))

    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    // Click logout button
    const logoutButton = screen.getByText('Logout')
    fireEvent.click(logoutButton)

    // Should still clear state and redirect even on error
    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith('Logout failed:', expect.any(Error))
      expect(window.location.href).toBe('/login')
    })

    consoleErrorSpy.mockRestore()
  })

  it('should clean up event listeners on unmount', () => {
    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener')
    
    const { unmount } = render(<Navigation />)
    
    unmount()
    
    // Verify event listeners were removed
    expect(removeEventListenerSpy).toHaveBeenCalledWith('auth-change', expect.any(Function))
    expect(removeEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function))
    expect(removeEventListenerSpy).toHaveBeenCalledWith('focus', expect.any(Function))
  })
})