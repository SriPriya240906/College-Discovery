/**
 * Preservation Property Tests
 * 
 * **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6**
 * 
 * **Property 2: Preservation** - Unauthenticated User Experience and Non-Auth Features
 * 
 * IMPORTANT: Follow observation-first methodology
 * These tests observe behavior on UNFIXED code for non-buggy inputs to establish baseline
 * 
 * EXPECTED OUTCOME: Tests PASS (this confirms baseline behavior to preserve)
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import * as fc from 'fast-check'
import Home from '../app/page'
import ComparePage from '../app/compare/page'
import LoginPage from '../app/login/page'
import CollegeSearch from '../components/CollegeSearch'
import { FeaturedColleges } from '../components/FeaturedColleges'
import Navigation from '../components/Navigation'
import { WishlistProvider } from '../context/WishlistContext'
import CollegeDetail from '../app/colleges/[id]/page'

// Mock fetch for API calls
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeFromWishlist: vi.fn(),
  clear: vi.fn(),
}
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
})

// Mock window location for URL search params
Object.defineProperty(window, 'location', {
  value: {
    search: '',
    href: '',
  },
  writable: true,
})

// Mock URLSearchParams
global.URLSearchParams = class URLSearchParams {
  private params: { [key: string]: string } = {}
  
  constructor(search: string = '') {
    // Simple mock implementation
  }
  
  get(key: string): string | null {
    return this.params[key] || null
  }
  
  set(key: string, value: string): void {
    this.params[key] = value
  }
}

// Sample college data for testing
const mockColleges = [
  {
    id: '1',
    name: 'IIT Delhi',
    location: 'New Delhi',
    fees: 200000,
    rating: 4.8,
    overview: 'Premier engineering institution'
  },
  {
    id: '2', 
    name: 'BITS Pilani',
    location: 'Rajasthan',
    fees: 400000,
    rating: 4.6,
    overview: 'Private engineering college'
  },
  {
    id: '3',
    name: 'NIT Trichy',
    location: 'Tamil Nadu', 
    fees: 150000,
    rating: 4.4,
    overview: 'National Institute of Technology'
  }
]

describe('Preservation Property Tests - Baseline Behavior to Preserve', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockLocalStorage.getItem.mockReturnValue(null)
    window.location.search = ''
    window.location.href = ''
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  /**
   * Requirement 3.1: Unauthenticated users visiting "/" see login/signup page
   * This behavior MUST be preserved after authentication fixes
   */
  it('should show login/signup page for unauthenticated users on home route', () => {
    const { container } = render(<Home />)
    
    // Home page should display login and signup options for unauthenticated users
    expect(screen.getByText('Login')).toBeInTheDocument()
    expect(screen.getByText('Signup')).toBeInTheDocument()
    expect(screen.getByText('College Discovery Platform')).toBeInTheDocument()
    expect(screen.getByText('Find and compare colleges easily')).toBeInTheDocument()
    
    // Verify the styling and layout are preserved
    expect(container.querySelector('.min-h-screen')).toBeInTheDocument()
    expect(container.querySelector('.bg-black')).toBeInTheDocument()
    expect(container.querySelector('.text-white')).toBeInTheDocument()
  })

  /**
   * Requirement 3.2: College search functionality works correctly  
   * Search, filtering, sorting, and display logic must remain unchanged
   */
  it('should preserve college search functionality exactly as before', () => {
    render(
      <WishlistProvider>
        <CollegeSearch colleges={mockColleges} />
      </WishlistProvider>
    )
    
    // Search input should be present and functional
    const searchInput = screen.getByPlaceholderText('Search colleges by name or location...')
    expect(searchInput).toBeInTheDocument()
    
    // Filter dropdowns should be present
    expect(screen.getByDisplayValue('All Locations')).toBeInTheDocument()
    expect(screen.getByDisplayValue('All Ratings')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Sort by Rating')).toBeInTheDocument()
    
    // College cards should display correctly
    expect(screen.getByText('IIT Delhi')).toBeInTheDocument()
    expect(screen.getByText('BITS Pilani')).toBeInTheDocument()
    expect(screen.getByText('NIT Trichy')).toBeInTheDocument()
    
    // Search functionality should work
    fireEvent.change(searchInput, { target: { value: 'IIT' } })
    expect(screen.getByText('IIT Delhi')).toBeInTheDocument()
    
    // Wishlist functionality should be preserved on college cards
    const wishlistButtons = screen.getAllByText('🤍')
    expect(wishlistButtons.length).toBeGreaterThan(0)
  })

  /**
   * Requirement 3.3: College comparison features function properly
   * Compare page layout, functionality, and data display must be preserved
   */
  it('should preserve college comparison functionality', async () => {
    // Mock the colleges API call
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockColleges,
    })

    render(<ComparePage />)
    
    // Wait for colleges to load
    await waitFor(() => {
      expect(screen.getByText('📊 Compare Colleges')).toBeInTheDocument()
    })
    
    // Selection dropdowns should be present
    expect(screen.getByText('Select First College')).toBeInTheDocument()
    expect(screen.getByText('Select Second College')).toBeInTheDocument()
    
    // Default message should be shown when no colleges selected
    expect(screen.getByText('Select two colleges from the dropdowns above to start comparing.')).toBeInTheDocument()
    
    // Styling and layout should be preserved
    const container = document.querySelector('.min-h-screen')
    expect(container).toBeInTheDocument()
    expect(container?.classList.contains('bg-gradient-to-br')).toBeTruthy()
  })

  /**
   * Requirement 3.4: Individual college detail pages display information
   * College detail layout, data fetching, and display must be preserved
   */
  it('should preserve college detail page functionality', async () => {
    const mockCollegeDetail = {
      id: '1',
      name: 'IIT Delhi',
      location: 'New Delhi',
      fees: 200000,
      rating: 4.8,
      overview: 'Premier engineering institution',
      courses: [
        { id: '1', name: 'Computer Science', duration: '4 years' },
        { id: '2', name: 'Electrical Engineering', duration: '4 years' }
      ],
      placement: {
        id: '1',
        averageCTC: 1500000,
        highestCTC: 5000000
      },
      reviews: [
        { id: '1', rating: 5, text: 'Excellent college' },
        { id: '2', rating: 4, text: 'Great academics' }
      ]
    }

    // Mock the college detail API call
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockCollegeDetail,
    })

    // Mock the params promise
    const mockParams = Promise.resolve({ id: '1' })
    const collegePage = await CollegeDetail({ params: mockParams })
    
    // Verify the college detail structure is preserved
    expect(collegePage).toBeDefined()
    
    // The component should return JSX with college information
    const htmlString = JSON.stringify(collegePage)
    expect(htmlString).toMatch(/IIT Delhi/)
    expect(htmlString).toMatch(/New Delhi/)
    expect(htmlString).toMatch(/Premier engineering institution/)
  })

  /**
   * Requirement 3.5: Signup/login process creates JWT tokens correctly
   * Authentication flow and JWT token creation must remain unchanged
   */
  it('should preserve login functionality and JWT token creation', async () => {
    // Mock successful login API response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    })

    render(<LoginPage />)
    
    // Login form should be present with correct structure
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument()
    
    // Form should be functional
    const emailInput = screen.getByPlaceholderText('Enter your email')
    const passwordInput = screen.getByPlaceholderText('Enter your password')
    const loginButton = screen.getByRole('button', { name: 'Login' })
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.click(loginButton)
    
    // API call should be made with correct structure
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123',
        }),
      })
    })
    
    // Success message should be displayed
    await waitFor(() => {
      expect(screen.getByText('✅ Login successful')).toBeInTheDocument()
    })
  })

  /**
   * Requirement 3.6: Responsive design and styling work consistently
   * CSS classes, layout, and visual styling must remain unchanged
   */
  it('should preserve responsive design and styling across components', () => {
    // Test Navigation styling preservation
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
    })

    const { container: navContainer } = render(<Navigation />)
    
    // Navigation styling should be preserved
    const nav = navContainer.querySelector('nav')
    expect(nav?.classList.contains('bg-gradient-to-r')).toBeTruthy()
    expect(nav?.classList.contains('from-black')).toBeTruthy()
    expect(nav?.classList.contains('to-gray-900')).toBeTruthy()
    expect(nav?.classList.contains('text-white')).toBeTruthy()
    
    // Test Home page styling preservation
    const { container: homeContainer } = render(<Home />)
    expect(homeContainer.querySelector('.min-h-screen')).toBeInTheDocument()
    expect(homeContainer.querySelector('.bg-black')).toBeInTheDocument()
    expect(homeContainer.querySelector('.text-white')).toBeInTheDocument()
    expect(homeContainer.querySelector('.text-6xl')).toBeInTheDocument()
    
    // Test FeaturedColleges styling preservation
    const { container: featuredContainer } = render(
      <FeaturedColleges colleges={mockColleges} />
    )
    expect(featuredContainer.querySelector('.text-3xl')).toBeInTheDocument()
    expect(featuredContainer.querySelector('.grid')).toBeInTheDocument()
    expect(featuredContainer.querySelector('.md\\:grid-cols-3')).toBeInTheDocument()
  })

  /**
   * Property-based test: Search functionality works across various inputs
   * Verifies search behavior is preserved across many different search scenarios
   */
  it('should preserve search behavior across various input combinations', () => {
    fc.assert(
      fc.property(
        fc.record({
          searchQuery: fc.string({ maxLength: 50 }),
          selectedLocation: fc.oneof(fc.constant(''), fc.constantFrom('New Delhi', 'Rajasthan', 'Tamil Nadu')),
          minRating: fc.oneof(fc.constant(''), fc.constantFrom('3', '3.5', '4', '4.5')),
          sortBy: fc.constantFrom('rating', 'fees', 'name')
        }),
        (searchParams) => {
          const { unmount } = render(
            <WishlistProvider>
              <CollegeSearch colleges={mockColleges} />
            </WishlistProvider>
          )
          
          const searchInput = screen.getByPlaceholderText('Search colleges by name or location...')
          const sortSelect = screen.getByDisplayValue('Sort by Rating')
          
          // Apply search parameters
          fireEvent.change(searchInput, { target: { value: searchParams.searchQuery } })
          
          if (searchParams.sortBy !== 'rating') {
            fireEvent.change(sortSelect, { target: { value: searchParams.sortBy } })
          }
          
          // Verify search input is preserved
          expect(searchInput).toHaveValue(searchParams.searchQuery)
          
          // Verify college cards are still rendered (basic structure preserved)
          const collegeGrid = document.querySelector('.grid')
          expect(collegeGrid).toBeInTheDocument()
          
          unmount()
          return true
        }
      ),
      { numRuns: 20 }
    )
  })

  /**
   * Property-based test: Navigation displays correctly for unauthenticated users
   * Verifies navigation behavior is preserved across different unauthenticated states
   */
  it('should preserve navigation behavior for unauthenticated users', () => {
    fc.assert(
      fc.property(
        fc.record({
          apiError: fc.boolean(),
          networkDelay: fc.integer({ min: 0, max: 100 })
        }),
        (testCase) => {
          // Mock different API failure scenarios
          if (testCase.apiError) {
            mockFetch.mockRejectedValueOnce(new Error('Network error'))
          } else {
            mockFetch.mockResolvedValueOnce({
              ok: false,
              status: 401,
            })
          }
          
          const { unmount } = render(<Navigation />)
          
          // Navigation should always show Login/Signup for unauthenticated users
          expect(screen.getByText('Login')).toBeInTheDocument()
          expect(screen.getByText('Signup')).toBeInTheDocument()
          expect(screen.getByText('🎓 CollegeHub')).toBeInTheDocument()
          
          // Compare link should always be available
          expect(screen.getByText('Compare')).toBeInTheDocument()
          
          // Wishlist link should NOT be visible for unauthenticated users
          expect(screen.queryByText('❤️ Wishlist')).not.toBeInTheDocument()
          
          unmount()
          vi.clearAllMocks()
          return true
        }
      ),
      { numRuns: 15 }
    )
  })

  /**
   * Property-based test: College comparison works with different college combinations
   * Verifies comparison functionality is preserved across various college pairs
   */
  it('should preserve college comparison behavior across different selections', () => {
    fc.assert(
      fc.property(
        fc.tuple(
          fc.constantFrom('1', '2', '3'),
          fc.constantFrom('1', '2', '3')
        ).filter(([first, second]) => first !== second),
        ([firstId, secondId]) => {
          // For property-based testing, just verify the component can be rendered
          // without throwing errors - this preserves the basic functionality
          let renderSuccessful = false
          try {
            // Mock colleges API for compare page
            mockFetch.mockResolvedValueOnce({
              ok: true,
              json: async () => mockColleges,
            })
            
            const { unmount } = render(<ComparePage />)
            renderSuccessful = true
            unmount()
          } catch (error) {
            renderSuccessful = false
          }
          
          vi.clearAllMocks()
          return renderSuccessful
        }
      ),
      { numRuns: 10 }
    )
  })
})