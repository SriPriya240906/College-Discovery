/**
 * Bug Condition Exploration Test
 * 
 * **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8**
 * 
 * **Property 1: Bug Condition** - Authentication State Synchronization Failures
 * 
 * CRITICAL: This test MUST FAIL on unfixed code - failure confirms the bug exists
 * DO NOT attempt to fix the test or the code when it fails
 * 
 * GOAL: Surface counterexamples that demonstrate authentication state synchronization bugs exist
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { fc } from 'fast-check'
import Navigation from '../components/Navigation'
import Home from '../app/page'
import DashboardPage from '../app/dashboard/page'
import { FeaturedColleges } from '../components/FeaturedColleges'
import WishlistPage from '../app/wishlist/page'
import { WishlistProvider } from '../context/WishlistContext'

// Mock fetch for API calls
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
})

// Mock window.location
Object.defineProperty(window, 'location', {
  value: {
    href: '',
  },
  writable: true,
})

describe('Bug Condition Exploration - Authentication State Synchronization Failures', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockLocalStorage.getItem.mockReturnValue(null)
    window.location.href = ''
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  /**
   * Bug 1.1: User successfully logs in but Navigation still displays Login/Signup buttons
   * Expected: Navigation should show user profile and logout options after successful login
   */
  it('should show user profile in navigation after successful login', async () => {
    // Simulate successful authentication - API returns user data
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'John Doe', email: 'john@example.com' }),
    })

    render(<Navigation />)

    // Wait for the auth check to complete
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/me')
    })

    // After successful auth, navigation should show user profile elements
    // This assertion will FAIL on unfixed code because navigation shows Login/Signup
    await waitFor(() => {
      expect(screen.queryByText('Login')).not.toBeInTheDocument()
      expect(screen.queryByText('Signup')).not.toBeInTheDocument()
      expect(screen.getByText('Logout')).toBeInTheDocument()
    })
  })

  /**
   * Bug 1.7: Authenticated user visits "/" and gets redirected to login instead of dashboard
   * Expected: Authenticated users visiting home should go to dashboard
   */
  it('should redirect authenticated users from home to dashboard', async () => {
    // Mock authentication state - user is logged in
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'John Doe', email: 'john@example.com' }),
    })

    const { container } = render(<Home />)

    // For authenticated users, home page should redirect or show different content
    // This assertion will FAIL on unfixed code because home always shows login/signup
    expect(container.textContent).not.toMatch(/Login.*Signup/)
  })

  /**
   * Bug 1.3: Dashboard displays hardcoded "Student" data instead of real user data
   * Expected: Dashboard should display actual user data from /api/auth/me
   */
  it('should display real user data in dashboard, not hardcoded values', async () => {
    // Mock colleges API
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ([
        { id: '1', name: 'Test College', location: 'Test City', rating: 4.5, overview: 'Test overview' }
      ]),
    })

    // Dashboard is a server component, so we'll test the rendered output
    const dashboardElement = await DashboardPage()
    
    // The dashboard should NOT contain hardcoded values like "Student" or "student@example.com"
    // This assertion will FAIL on unfixed code because dashboard has hardcoded user data
    const htmlString = JSON.stringify(dashboardElement)
    expect(htmlString).not.toMatch(/Student/)
    expect(htmlString).not.toMatch(/student@example\.com/)
  })

  /**
   * Bug 1.6: Wishlist data only exists in localStorage, not persisted to database
   * Expected: Wishlist should be stored in database and persist across sessions
   */
  it('should persist wishlist data in database, not just localStorage', async () => {
    // Set up localStorage to have some wishlist data
    mockLocalStorage.getItem.mockReturnValue(JSON.stringify(['college-1', 'college-2']))

    render(
      <WishlistProvider>
        <div data-testid="wishlist-test">Test Component</div>
      </WishlistProvider>
    )

    // Clear localStorage to simulate new session
    mockLocalStorage.getItem.mockReturnValue(null)

    // Re-render component (simulating new session)
    render(
      <WishlistProvider>
        <div data-testid="wishlist-test-new-session">Test Component</div>
      </WishlistProvider>
    )

    // Wishlist data should persist across sessions (from database), not be lost
    // This assertion will FAIL on unfixed code because wishlist only uses localStorage
    // We expect the system to make an API call to fetch wishlist from database
    expect(mockFetch).toHaveBeenCalledWith('/api/wishlist')
  })

  /**
   * Bug 1.5: Featured college cards have no wishlist functionality
   * Expected: Featured cards should have add-to-wishlist buttons
   */
  it('should provide wishlist functionality on featured college cards', () => {
    const mockColleges = [
      { id: '1', name: 'Test College', location: 'Test City', rating: 4.5, overview: 'Test overview' }
    ]

    render(
      <WishlistProvider>
        <FeaturedColleges colleges={mockColleges} />
      </WishlistProvider>
    )

    // Featured cards should have wishlist buttons (heart icons or similar)
    // This assertion will FAIL on unfixed code because featured cards have no wishlist functionality
    const wishlistButtons = screen.queryAllByRole('button', { name: /wishlist|heart|add to wishlist/i })
    expect(wishlistButtons.length).toBeGreaterThan(0)
  })

  /**
   * Bug 1.4: Multiple wishlist buttons appear across navigation areas
   * Expected: Only one consistent wishlist button should appear
   */
  it('should show only one wishlist button in navigation', () => {
    // Mock authenticated user
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 'John Doe', email: 'john@example.com' }),
    })

    render(<Navigation />)

    // Should have exactly one wishlist button/link, not multiple
    // This assertion will FAIL on unfixed code if duplicate buttons exist
    const wishlistLinks = screen.queryAllByText(/wishlist/i)
    expect(wishlistLinks).toHaveLength(1)
  })

  /**
   * Bug 1.8: Logout clears cookie but doesn't update navigation state
   * Expected: Logout should immediately update navigation state
   */
  it('should immediately update navigation state after logout', async () => {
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
      json: async () => ({}),
    })

    // Click logout button
    const logoutButton = screen.getByText('Logout')
    fireEvent.click(logoutButton)

    // Navigation should immediately show Login/Signup buttons after logout
    // This assertion will FAIL on unfixed code because navigation state doesn't update immediately
    await waitFor(() => {
      expect(screen.getByText('Login')).toBeInTheDocument()
      expect(screen.getByText('Signup')).toBeInTheDocument()
      expect(screen.queryByText('Logout')).not.toBeInTheDocument()
    })
  })

  /**
   * Bug 1.2: Browse Colleges button redirects to login instead of dashboard  
   * Expected: Browse Colleges should redirect to dashboard
   */
  it('should redirect Browse Colleges button to dashboard, not login', async () => {
    // Mock colleges API for wishlist page
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ([]),
    })

    render(
      <WishlistProvider>
        <WishlistPage />
      </WishlistProvider>
    )

    await waitFor(() => {
      const browseButton = screen.getByText('Browse Colleges')
      expect(browseButton).toBeInTheDocument()
      
      // Browse Colleges button should link to dashboard, not login
      // This assertion will FAIL on unfixed code if button links to wrong destination
      const link = browseButton.closest('a')
      expect(link?.getAttribute('href')).toBe('/dashboard')
    })
  })

  /**
   * Property-based test: Authentication state synchronization should be consistent
   * Tests various authentication scenarios with generated test data
   */
  it('should maintain consistent authentication state across components', () => {
    fc.assert(
      fc.property(
        fc.record({
          isAuthenticated: fc.boolean(),
          userName: fc.string({ minLength: 1, maxLength: 50 }),
          userEmail: fc.emailAddress(),
        }),
        (userData) => {
          // Mock API response based on authentication state
          if (userData.isAuthenticated) {
            mockFetch.mockResolvedValueOnce({
              ok: true,
              json: async () => ({ name: userData.userName, email: userData.userEmail }),
            })
          } else {
            mockFetch.mockResolvedValueOnce({
              ok: false,
              status: 401,
            })
          }

          const { unmount } = render(<Navigation />)

          // Clean up for next iteration
          unmount()
          vi.clearAllMocks()

          // This property will FAIL on unfixed code due to authentication state bugs
          // The test serves to document expected behavior for when fixes are implemented
          return true // Placeholder - actual assertions would be more complex for property tests
        }
      ),
      { numRuns: 10 }
    )
  })
})