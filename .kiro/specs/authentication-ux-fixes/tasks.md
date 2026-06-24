# Implementation Tasks

## Bug Condition Exploration Tests

- [x] 1. Write bug condition exploration test
  - **Property 1: Bug Condition** - Authentication State Synchronization Failures
  - **CRITICAL**: This test MUST FAIL on unfixed code - failure confirms the bug exists
  - **DO NOT attempt to fix the test or the code when it fails**
  - **NOTE**: This test encodes the expected behavior - it will validate the fix when it passes after implementation
  - **GOAL**: Surface counterexamples that demonstrate authentication state synchronization bugs exist
  - **Scoped PBT Approach**: Focus on concrete failing scenarios: login success with stale navigation, home route redirects, hardcoded dashboard data, localStorage-only wishlist
  - Test implementation details from Bug Condition in design:
    - User logs in successfully but Navigation still shows Login/Signup buttons
    - Authenticated user visits "/" and gets redirected to login instead of dashboard
    - Dashboard displays hardcoded "Student" data instead of real user data from /api/auth/me
    - Wishlist data only exists in localStorage, not persisted to database
    - Featured college cards have no wishlist functionality
    - Multiple wishlist buttons appear across navigation areas
    - Logout clears cookie but doesn't update navigation state
    - Browse Colleges button redirects to login instead of dashboard
  - The test assertions should match the Expected Behavior Properties from design
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test FAILS (this is correct - it proves the bug exists)
  - Document counterexamples found to understand root cause
  - Mark task complete when test is written, run, and failure is documented
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

## Preservation Tests

- [x] 2. Write preservation property tests (BEFORE implementing fix)
  - **Property 2: Preservation** - Unauthenticated User Experience and Non-Auth Features
  - **IMPORTANT**: Follow observation-first methodology
  - Observe behavior on UNFIXED code for non-buggy inputs:
    - Unauthenticated users visiting "/" see login/signup page
    - College search functionality works correctly
    - College comparison features function properly
    - Individual college detail pages display information
    - Signup/login process creates JWT tokens correctly
    - Responsive design and styling work consistently
  - Write property-based tests capturing observed behavior patterns from Preservation Requirements
  - Property-based testing generates many test cases for stronger guarantees
  - Run tests on UNFIXED code
  - **EXPECTED OUTCOME**: Tests PASS (this confirms baseline behavior to preserve)
  - Mark task complete when tests are written, run, and passing on unfixed code
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

## Implementation

- [-] 3. Fix authentication state synchronization and UX bugs

  - [x] 3.1 Fix Navigation component authentication state management
    - Update Navigation.tsx to properly refresh user state after authentication changes
    - Add event listener or state management to detect login/logout events
    - Improve handleLogout function to clear state immediately and redirect to login
    - Handle authentication errors gracefully
    - _Bug_Condition: isBugCondition(input) where navigationShowsLoginButtons(input.context) AND input.isAuthenticated == true_
    - _Expected_Behavior: Navigation displays user profile, logout button, wishlist link while hiding Login/Signup for authenticated users_
    - _Preservation: Unauthenticated users continue to see Login/Signup buttons_
    - _Requirements: 1.1, 1.8, 2.1, 2.8_

  - [x] 3.2 Fix home route authentication logic
    - Update app/page.tsx to check authentication status on page load
    - Redirect authenticated users to /dashboard instead of showing login/signup
    - Preserve login/signup page display for unauthenticated users
    - Handle authentication check errors and expired tokens
    - _Bug_Condition: isBugCondition(input) where input.userAction == "visit_home_route" AND input.isAuthenticated == true AND redirectsToLogin(input)_
    - _Expected_Behavior: Authenticated users visiting "/" are redirected to /dashboard_
    - _Preservation: Unauthenticated users visiting "/" continue to see login/signup page_
    - _Requirements: 1.7, 2.7, 3.1_

  - [x] 3.3 Replace hardcoded dashboard user data with real API data
    - Update app/dashboard/page.tsx to fetch user data from /api/auth/me
    - Remove hardcoded user object ("Student", "student@example.com")
    - Add proper error handling for authentication failures
    - Redirect to login if user data cannot be loaded
    - _Bug_Condition: isBugCondition(input) where input.userAction == "view_profile" AND input.context == "dashboard" AND showsHardcodedData(input)_
    - _Expected_Behavior: Dashboard displays actual user data (name, email) from database via JWT token_
    - _Preservation: Dashboard layout and other functionality remain unchanged_
    - _Requirements: 1.3, 2.3_

  - [x] 3.4 Remove duplicate navigation elements from dashboard
    - Remove duplicate wishlist button and profile button from dashboard page nav
    - Keep only search and statistics sections in dashboard
    - Rely on Navigation.tsx component for all navigation elements
    - Ensure consistent navigation experience across all pages
    - _Bug_Condition: isBugCondition(input) where duplicateWishlistButtons(input.context)_
    - _Expected_Behavior: Only one consistent wishlist button appears in navigation_
    - _Preservation: Dashboard search and statistics functionality unchanged_
    - _Requirements: 1.4, 2.4_

  - [x] 3.5 Create wishlist API endpoints for database persistence
    - Create new file app/api/wishlist/route.ts
    - Implement GET endpoint to fetch user's saved colleges using JWT authentication
    - Implement POST endpoint to add college to user's wishlist (create SavedCollege record)
    - Implement DELETE endpoint to remove college from user's wishlist
    - Add JWT token validation to all endpoints (return 401 for invalid/missing tokens)
    - Extract userId from JWT token for all database operations
    - _Bug_Condition: isBugCondition(input) where input.userAction == "add_to_wishlist" AND onlyLocalStorage(input.context)_
    - _Expected_Behavior: Wishlist stored in database per-user using SavedCollege model, persists across sessions/devices_
    - _Preservation: Wishlist functionality interface remains the same for components_
    - _Requirements: 1.6, 2.6_

  - [x] 3.6 Replace localStorage wishlist with database-backed implementation
    - Update context/WishlistContext.tsx to use database API instead of localStorage
    - Replace addToWishlist to call POST /api/wishlist instead of localStorage
    - Replace removeFromWishlist to call DELETE /api/wishlist instead of localStorage
    - Fetch user's wishlist from GET /api/wishlist on provider initialization
    - Handle authentication errors and network failures gracefully
    - _Bug_Condition: isBugCondition(input) where input.userAction == "add_to_wishlist" AND onlyLocalStorage(input.context)_
    - _Expected_Behavior: Wishlist data persists across browsers/devices via database storage_
    - _Preservation: WishlistContext interface remains unchanged for consuming components_
    - _Requirements: 1.6, 2.6_

  - [x] 3.7 Add wishlist functionality to featured college cards
    - Update components/FeaturedColleges.tsx to integrate wishlist functionality
    - Import and use WishlistContext in the component
    - Add heart button to each featured college card
    - Show filled/unfilled heart based on current wishlist status
    - Handle add/remove wishlist actions when heart button is clicked
    - _Bug_Condition: isBugCondition(input) where input.userAction == "view_featured_cards" AND noWishlistFunctionality(input.context)_
    - _Expected_Behavior: Featured college cards have wishlist functionality with add-to-wishlist buttons_
    - _Preservation: Featured colleges display and ranking logic remain unchanged_
    - _Requirements: 1.5, 2.5_

  - [x] 3.8 Fix Browse Colleges link in wishlist page
    - Update app/wishlist/page.tsx "Browse Colleges" button destination
    - Change href from current target to /dashboard for proper navigation flow
    - Ensure authenticated users are directed to dashboard when clicking Browse Colleges
    - _Bug_Condition: isBugCondition(input) where input.userAction == "click_browse_colleges" AND input.context == "wishlist_page" AND redirectsToLogin(input)_
    - _Expected_Behavior: Browse Colleges button redirects to dashboard (/dashboard)_
    - _Preservation: Wishlist page layout and functionality remain unchanged_
    - _Requirements: 1.2, 2.2_

  - [-] 3.9 Verify bug condition exploration test now passes
    - **Property 1: Expected Behavior** - Authentication State Synchronization Fixed
    - **IMPORTANT**: Re-run the SAME test from task 1 - do NOT write a new test
    - The test from task 1 encodes the expected behavior
    - When this test passes, it confirms the expected behavior is satisfied
    - Run bug condition exploration test from step 1
    - **EXPECTED OUTCOME**: Test PASSES (confirms bugs are fixed)
    - Verify all authentication state synchronization issues are resolved
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

  - [~] 3.10 Verify preservation tests still pass
    - **Property 2: Preservation** - Unauthenticated User Experience Preserved
    - **IMPORTANT**: Re-run the SAME tests from task 2 - do NOT write new tests
    - Run preservation property tests from step 2
    - **EXPECTED OUTCOME**: Tests PASS (confirms no regressions)
    - Confirm all tests still pass after fix (no regressions to unauthenticated features)
    - Verify search, comparison, college details, and styling remain unchanged

## Validation

- [~] 4. Checkpoint - Ensure all authentication and UX fixes are working
  - Verify all property-based tests pass (both bug condition and preservation)
  - Test complete user authentication flow: login → navigation → dashboard → wishlist → logout
  - Verify authentication state synchronization across all components
  - Confirm wishlist data persists properly in database
  - Test that all non-authentication features continue to work identically
  - Ask user if any issues or questions arise during validation