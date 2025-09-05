const { test, expect } = require('@playwright/test');

test.describe('Red Hat Learning Paths - Search Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the homepage', async ({ page }) => {
    await expect(page).toHaveTitle(/Red Hat Learning Paths/);
    await expect(page.locator('h1')).toContainText('Red Hat Learning Paths');
  });

  test('should display search form', async ({ page }) => {
    await expect(page.locator('input[placeholder*="Search for Red Hat technologies"]')).toBeVisible();
    await expect(page.locator('button:has-text("Search Learning Resources")')).toBeVisible();
  });

  test('should show features section when no search performed', async ({ page }) => {
    await expect(page.locator('text=Why Choose Red Hat Learning Paths?')).toBeVisible();
    await expect(page.locator('text=AI-Powered Recommendations')).toBeVisible();
    await expect(page.locator('text=Comprehensive Content')).toBeVisible();
  });

  test('should perform search and show results', async ({ page }) => {
    // Mock the API response
    await page.route('**/search', async route => {
      const json = {
        query: 'OpenShift',
        results: [
          {
            title: 'OpenShift Documentation',
            url: 'https://docs.openshift.com',
            description: 'Official OpenShift documentation',
            source: 'redhat',
            relevance_score: 0.95,
            track: 'administrator',
            level: 'intermediate'
          },
          {
            title: 'OpenShift Tutorial',
            url: 'https://youtube.com/watch?v=example',
            description: 'Video tutorial for OpenShift',
            source: 'youtube',
            relevance_score: 0.85,
            track: 'developer',
            level: 'beginner'
          }
        ],
        learning_paths: [
          {
            track: 'administrator',
            level: 'beginner',
            estimated_duration: '4-6 weeks',
            prerequisites: ['Basic Linux knowledge'],
            steps: [
              {
                title: 'OpenShift Basics',
                description: 'Learn OpenShift fundamentals',
                duration: '2 weeks'
              }
            ]
          }
        ],
        total_results: 2,
        processing_time: 1.5
      };
      await route.fulfill({ json });
    });

    // Perform search
    await page.fill('input[placeholder*="Search for Red Hat technologies"]', 'OpenShift');
    await page.click('button:has-text("Search Learning Resources")');

    // Wait for results
    await expect(page.locator('text=Search Results for "OpenShift"')).toBeVisible();
    await expect(page.locator('text=OpenShift Documentation')).toBeVisible();
    await expect(page.locator('text=OpenShift Tutorial')).toBeVisible();
  });

  test('should switch between search results and learning paths tabs', async ({ page }) => {
    // Mock API response
    await page.route('**/search', async route => {
      await route.fulfill({
        json: {
          query: 'OpenShift',
          results: [
            {
              title: 'Test Result',
              url: 'https://example.com',
              description: 'Test description',
              source: 'redhat',
              relevance_score: 0.9,
              track: 'administrator',
              level: 'beginner'
            }
          ],
          learning_paths: [
            {
              track: 'administrator',
              level: 'beginner',
              estimated_duration: '4 weeks',
              prerequisites: ['Linux basics'],
              steps: [
                {
                  title: 'Step 1',
                  description: 'First step',
                  duration: '1 week'
                }
              ]
            }
          ],
          total_results: 1,
          processing_time: 1.0
        }
      });
    });

    // Perform search
    await page.fill('input[placeholder*="Search for Red Hat technologies"]', 'OpenShift');
    await page.click('button:has-text("Search Learning Resources")');

    // Wait for results
    await expect(page.locator('text=Search Results for "OpenShift"')).toBeVisible();

    // Click on Learning Paths tab
    await page.click('button:has-text("Learning Paths")');
    await expect(page.locator('text=Administrator Track - Beginner Level')).toBeVisible();

    // Go back to Search Results tab
    await page.click('button:has-text("Search Results")');
    await expect(page.locator('text=Test Result')).toBeVisible();
  });

  test('should use quick search buttons', async ({ page }) => {
    // Mock API response
    await page.route('**/search', async route => {
      await route.fulfill({
        json: {
          query: 'OpenShift',
          results: [],
          learning_paths: [],
          total_results: 0,
          processing_time: 0.5
        }
      });
    });

    // Click OpenShift quick search button
    await page.click('button:has-text("OpenShift")');

    // Should see the search was performed
    await expect(page.locator('text=Search Results for "OpenShift"')).toBeVisible();
  });

  test('should show and hide filters', async ({ page }) => {
    // Click filter button
    await page.click('button[aria-label*="filter"], button:has([data-testid="filter-icon"])');

    // Should show filter options
    await expect(page.locator('text=Learning Track')).toBeVisible();
    await expect(page.locator('text=Skill Level')).toBeVisible();
  });

  test('should filter results by track and level', async ({ page }) => {
    // Mock API response
    await page.route('**/search', async route => {
      await route.fulfill({
        json: {
          query: 'OpenShift',
          results: [
            {
              title: 'Admin Result',
              url: 'https://example.com/admin',
              description: 'Administrator content',
              source: 'redhat',
              relevance_score: 0.9,
              track: 'administrator',
              level: 'beginner'
            },
            {
              title: 'Dev Result',
              url: 'https://example.com/dev',
              description: 'Developer content',
              source: 'redhat',
              relevance_score: 0.8,
              track: 'developer',
              level: 'beginner'
            }
          ],
          learning_paths: [],
          total_results: 2,
          processing_time: 1.0
        }
      });
    });

    // Show filters
    await page.click('button[aria-label*="filter"], button:has([data-testid="filter-icon"])');

    // Select administrator track
    await page.selectOption('select:has-text("All Tracks")', 'administrator');

    // Perform search
    await page.fill('input[placeholder*="Search for Red Hat technologies"]', 'OpenShift');
    await page.click('button:has-text("Search Learning Resources")');

    // Should show filtered results
    await expect(page.locator('text=Search Results for "OpenShift"')).toBeVisible();
  });

  test('should handle search errors gracefully', async ({ page }) => {
    // Mock API error
    await page.route('**/search', async route => {
      await route.abort('failed');
    });

    // Perform search
    await page.fill('input[placeholder*="Search for Red Hat technologies"]', 'OpenShift');
    await page.click('button:has-text("Search Learning Resources")');

    // Should show error message
    await expect(page.locator('text=Search Error')).toBeVisible();
  });

  test('should show loading state during search', async ({ page }) => {
    // Mock slow API response
    await page.route('**/search', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      await route.fulfill({
        json: {
          query: 'OpenShift',
          results: [],
          learning_paths: [],
          total_results: 0,
          processing_time: 2.0
        }
      });
    });

    // Start search
    await page.fill('input[placeholder*="Search for Red Hat technologies"]', 'OpenShift');
    await page.click('button:has-text("Search Learning Resources")');

    // Should show loading state
    await expect(page.locator('text=Searching...')).toBeVisible();
    
    // Input should be disabled
    await expect(page.locator('input[placeholder*="Search for Red Hat technologies"]')).toBeDisabled();
  });

  test('should navigate to other pages', async ({ page }) => {
    // Test navigation to Learning Paths page
    await page.click('a:has-text("Learning Paths")');
    await expect(page.locator('text=Red Hat Learning Tracks')).toBeVisible();

    // Test navigation to About page
    await page.click('a:has-text("About")');
    await expect(page.locator('text=About Red Hat Learning Paths')).toBeVisible();

    // Test navigation back to Search page
    await page.click('a:has-text("Search")');
    await expect(page.locator('input[placeholder*="Search for Red Hat technologies"]')).toBeVisible();
  });

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Should still show main elements
    await expect(page.locator('h1:has-text("Red Hat Learning Paths")')).toBeVisible();
    await expect(page.locator('input[placeholder*="Search for Red Hat technologies"]')).toBeVisible();
    await expect(page.locator('button:has-text("Search Learning Resources")')).toBeVisible();
  });

  test('should have proper accessibility attributes', async ({ page }) => {
    // Check for proper ARIA labels and roles
    await expect(page.locator('input[placeholder*="Search for Red Hat technologies"]')).toHaveAttribute('type', 'text');
    await expect(page.locator('button:has-text("Search Learning Resources")')).toHaveAttribute('type', 'submit');
    
    // Check that images have alt text
    const images = page.locator('img');
    const imageCount = await images.count();
    for (let i = 0; i < imageCount; i++) {
      await expect(images.nth(i)).toHaveAttribute('alt');
    }
  });
});

test.describe('Red Hat Learning Paths - Navigation', () => {
  test('should have working header navigation', async ({ page }) => {
    await page.goto('/');

    // Test logo click
    await page.click('a:has-text("Red Hat Learning Paths")');
    await expect(page).toHaveURL('/');

    // Test Learning Paths link
    await page.click('a:has-text("Learning Paths")');
    await expect(page).toHaveURL('/learning-paths');
    await expect(page.locator('text=Red Hat Learning Tracks')).toBeVisible();

    // Test About link
    await page.click('a:has-text("About")');
    await expect(page).toHaveURL('/about');
    await expect(page.locator('text=About Red Hat Learning Paths')).toBeVisible();
  });
});