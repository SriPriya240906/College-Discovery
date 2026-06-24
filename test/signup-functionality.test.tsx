/**
 * Signup Functionality Test
 * Tests that the signup page works correctly after fixes
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import SignupPage from '../app/signup/page'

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

// Mock auth events
vi.mock('../lib/auth-events', () => ({
  triggerAuthRefresh: vi.fn(),
}))

describe('Signup Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockPush.mockClear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render signup form with all required fields', () => {
    render(<SignupPage />)

    expect(screen.getByRole('heading', { name: 'Sign Up' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your full name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your password (min 6 characters)')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Confirm your password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign Up' })).toBeInTheDocument()
    expect(screen.getByText('Login')).toBeInTheDocument()
  })

  it('should validate required fields', async () => {
    render(<SignupPage />)

    const submitButton = screen.getByRole('button', { name: 'Sign Up' })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Name is required')).toBeInTheDocument()
    })

    // Fill name but leave email empty
    fireEvent.change(screen.getByPlaceholderText('Enter your full name'), {
      target: { value: 'John Doe' }
    })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument()
    })
  })

  it('should validate password confirmation', async () => {
    render(<SignupPage />)

    fireEvent.change(screen.getByPlaceholderText('Enter your full name'), {
      target: { value: 'John Doe' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'john@example.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your password (min 6 characters)'), {
      target: { value: 'password123' }
    })
    fireEvent.change(screen.getByPlaceholderText('Confirm your password'), {
      target: { value: 'password456' }
    })

    const submitButton = screen.getByRole('button', { name: 'Sign Up' })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
    })
  })

  it('should validate minimum password length', async () => {
    render(<SignupPage />)

    fireEvent.change(screen.getByPlaceholderText('Enter your full name'), {
      target: { value: 'John Doe' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'john@example.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your password (min 6 characters)'), {
      target: { value: '123' }
    })
    fireEvent.change(screen.getByPlaceholderText('Confirm your password'), {
      target: { value: '123' }
    })

    const submitButton = screen.getByRole('button', { name: 'Sign Up' })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Password must be at least 6 characters long')).toBeInTheDocument()
    })
  })

  it('should handle successful signup and redirect to dashboard', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        user: { id: '1', name: 'John Doe', email: 'john@example.com' }
      }),
    })

    render(<SignupPage />)

    fireEvent.change(screen.getByPlaceholderText('Enter your full name'), {
      target: { value: 'John Doe' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'john@example.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your password (min 6 characters)'), {
      target: { value: 'password123' }
    })
    fireEvent.change(screen.getByPlaceholderText('Confirm your password'), {
      target: { value: 'password123' }
    })

    const submitButton = screen.getByRole('button', { name: 'Sign Up' })
    fireEvent.click(submitButton)

    // Verify API call
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'John Doe',
          email: 'john@example.com',
          password: 'password123',
        }),
      })
    })

    // Verify success message
    await waitFor(() => {
      expect(screen.getByText('✅ Signup successful! Redirecting to dashboard...')).toBeInTheDocument()
    })

    // Wait for redirect (should happen after 1.5s)
    await new Promise(resolve => setTimeout(resolve, 1600))
    expect(mockPush).toHaveBeenCalledWith('/dashboard')
  })

  it('should handle signup errors from API', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'User already exists with this email' }),
    })

    render(<SignupPage />)

    fireEvent.change(screen.getByPlaceholderText('Enter your full name'), {
      target: { value: 'John Doe' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'existing@example.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your password (min 6 characters)'), {
      target: { value: 'password123' }
    })
    fireEvent.change(screen.getByPlaceholderText('Confirm your password'), {
      target: { value: 'password123' }
    })

    const submitButton = screen.getByRole('button', { name: 'Sign Up' })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('User already exists with this email')).toBeInTheDocument()
    })

    expect(mockPush).not.toHaveBeenCalled()
  })

  it('should show loading state during signup', async () => {
    // Mock a slow API response
    mockFetch.mockImplementationOnce(() => 
      new Promise(resolve => setTimeout(() => resolve({
        ok: true,
        json: async () => ({ success: true })
      }), 100))
    )

    render(<SignupPage />)

    fireEvent.change(screen.getByPlaceholderText('Enter your full name'), {
      target: { value: 'John Doe' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'john@example.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your password (min 6 characters)'), {
      target: { value: 'password123' }
    })
    fireEvent.change(screen.getByPlaceholderText('Confirm your password'), {
      target: { value: 'password123' }
    })

    const submitButton = screen.getByRole('button', { name: 'Sign Up' })
    fireEvent.click(submitButton)

    // Check loading state
    expect(screen.getByRole('button', { name: 'Creating Account...' })).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeDisabled()

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Creating Account...' })).not.toBeInTheDocument()
    })
  })
})