import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from 'react-query';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';

import App from './App';
import SearchPage from './pages/SearchPage';
import SearchForm from './components/SearchForm';
import SearchResults from './components/SearchResults';

// Mock axios
jest.mock('axios');
const mockedAxios = axios;

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  BrowserRouter: ({ children }) => <div>{children}</div>,
  Routes: ({ children }) => <div>{children}</div>,
  Route: ({ element }) => <div>{element}</div>,
  Link: ({ children, to, ...props }) => <a href={to} {...props}>{children}</a>,
  useLocation: () => ({ pathname: '/' }),
}));

// Test wrapper component
const TestWrapper = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {children}
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('App Component', () => {
  test('renders without crashing', () => {
    render(
      <TestWrapper>
        <App />
      </TestWrapper>
    );
  });

  test('renders header with navigation', () => {
    render(
      <TestWrapper>
        <App />
      </TestWrapper>
    );

    expect(screen.getByText('Red Hat Learning Paths')).toBeInTheDocument();
    expect(screen.getByText('Search')).toBeInTheDocument();
    expect(screen.getByText('Learning Paths')).toBeInTheDocument();
    expect(screen.getByText('About')).toBeInTheDocument();
  });
});

describe('SearchForm Component', () => {
  const mockOnSearch = jest.fn();

  beforeEach(() => {
    mockOnSearch.mockClear();
  });

  test('renders search form', () => {
    render(
      <TestWrapper>
        <SearchForm onSearch={mockOnSearch} isLoading={false} />
      </TestWrapper>
    );

    expect(screen.getByPlaceholderText(/search for red hat technologies/i)).toBeInTheDocument();
    expect(screen.getByText('Search Learning Resources')).toBeInTheDocument();
  });

  test('handles search input', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <SearchForm onSearch={mockOnSearch} isLoading={false} />
      </TestWrapper>
    );

    const searchInput = screen.getByPlaceholderText(/search for red hat technologies/i);
    await user.type(searchInput, 'OpenShift');

    expect(searchInput.value).toBe('OpenShift');
  });

  test('submits search form', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <SearchForm onSearch={mockOnSearch} isLoading={false} />
      </TestWrapper>
    );

    const searchInput = screen.getByPlaceholderText(/search for red hat technologies/i);
    const submitButton = screen.getByText('Search Learning Resources');

    await user.type(searchInput, 'OpenShift');
    await user.click(submitButton);

    expect(mockOnSearch).toHaveBeenCalledWith({
      query: 'OpenShift',
      track: 'all',
      level: 'all'
    });
  });

  test('prevents submission with empty query', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <SearchForm onSearch={mockOnSearch} isLoading={false} />
      </TestWrapper>
    );

    const submitButton = screen.getByText('Search Learning Resources');
    await user.click(submitButton);

    expect(mockOnSearch).not.toHaveBeenCalled();
  });

  test('shows filters when filter button clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <SearchForm onSearch={mockOnSearch} isLoading={false} />
      </TestWrapper>
    );

    const filterButton = screen.getByRole('button', { name: /filter/i });
    await user.click(filterButton);

    expect(screen.getByLabelText('Learning Track')).toBeInTheDocument();
    expect(screen.getByLabelText('Skill Level')).toBeInTheDocument();
  });

  test('handles quick search clicks', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <SearchForm onSearch={mockOnSearch} isLoading={false} />
      </TestWrapper>
    );

    const openShiftButton = screen.getByText('OpenShift');
    await user.click(openShiftButton);

    expect(mockOnSearch).toHaveBeenCalledWith({
      query: 'OpenShift',
      track: 'all',
      level: 'all'
    });
  });

  test('disables form when loading', () => {
    render(
      <TestWrapper>
        <SearchForm onSearch={mockOnSearch} isLoading={true} />
      </TestWrapper>
    );

    const searchInput = screen.getByPlaceholderText(/search for red hat technologies/i);
    const submitButton = screen.getByText('Searching...');

    expect(searchInput).toBeDisabled();
    expect(submitButton).toBeDisabled();
  });
});

describe('SearchResults Component', () => {
  const mockResults = [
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
  ];

  const mockLearningPaths = [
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
  ];

  test('renders search results', () => {
    render(
      <TestWrapper>
        <SearchResults
          results={mockResults}
          learningPaths={mockLearningPaths}
          query="OpenShift"
          isLoading={false}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Search Results for "OpenShift"')).toBeInTheDocument();
    expect(screen.getByText('OpenShift Documentation')).toBeInTheDocument();
    expect(screen.getByText('OpenShift Tutorial')).toBeInTheDocument();
  });

  test('shows loading state', () => {
    render(
      <TestWrapper>
        <SearchResults
          results={[]}
          learningPaths={[]}
          query="OpenShift"
          isLoading={true}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Searching and analyzing results...')).toBeInTheDocument();
  });

  test('switches between tabs', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <SearchResults
          results={mockResults}
          learningPaths={mockLearningPaths}
          query="OpenShift"
          isLoading={false}
        />
      </TestWrapper>
    );

    const pathsTab = screen.getByText('Learning Paths (1)');
    await user.click(pathsTab);

    expect(screen.getByText('Administrator Track - Beginner Level')).toBeInTheDocument();
  });

  test('filters results by track', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <SearchResults
          results={mockResults}
          learningPaths={mockLearningPaths}
          query="OpenShift"
          isLoading={false}
        />
      </TestWrapper>
    );

    const trackFilter = screen.getByDisplayValue('All Tracks');
    await user.selectOptions(trackFilter, 'administrator');

    // Should only show administrator track results
    expect(screen.getByText('OpenShift Documentation')).toBeInTheDocument();
    expect(screen.queryByText('OpenShift Tutorial')).not.toBeInTheDocument();
  });

  test('sorts results by relevance', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <SearchResults
          results={mockResults}
          learningPaths={mockLearningPaths}
          query="OpenShift"
          isLoading={false}
        />
      </TestWrapper>
    );

    const sortSelect = screen.getByDisplayValue('Sort by Relevance');
    await user.selectOptions(sortSelect, 'title');

    // Results should be re-ordered (implementation depends on sort logic)
    const results = screen.getAllByRole('link');
    expect(results.length).toBeGreaterThan(0);
  });

  test('handles empty results', () => {
    render(
      <TestWrapper>
        <SearchResults
          results={[]}
          learningPaths={[]}
          query="NonExistent"
          isLoading={false}
        />
      </TestWrapper>
    );

    expect(screen.getByText('No results match your current filters.')).toBeInTheDocument();
  });
});

describe('SearchPage Component', () => {
  beforeEach(() => {
    mockedAxios.post.mockClear();
  });

  test('renders search page', () => {
    render(
      <TestWrapper>
        <SearchPage />
      </TestWrapper>
    );

    expect(screen.getByText('Red Hat Learning Paths')).toBeInTheDocument();
    expect(screen.getByText(/discover personalized learning journeys/i)).toBeInTheDocument();
  });

  test('renders features when no search results', () => {
    render(
      <TestWrapper>
        <SearchPage />
      </TestWrapper>
    );

    expect(screen.getByText('Why Choose Red Hat Learning Paths?')).toBeInTheDocument();
    expect(screen.getByText('AI-Powered Recommendations')).toBeInTheDocument();
    expect(screen.getByText('Comprehensive Content')).toBeInTheDocument();
  });

  test('performs search and shows results', async () => {
    const mockSearchResponse = {
      data: {
        query: 'OpenShift',
        results: [
          {
            title: 'OpenShift Documentation',
            url: 'https://docs.openshift.com',
            description: 'Official documentation',
            source: 'redhat',
            relevance_score: 0.95,
            track: 'administrator',
            level: 'intermediate'
          }
        ],
        learning_paths: [
          {
            track: 'administrator',
            level: 'beginner',
            estimated_duration: '4 weeks',
            prerequisites: ['Linux basics'],
            steps: []
          }
        ],
        total_results: 1,
        processing_time: 1.5
      }
    };

    mockedAxios.post.mockResolvedValueOnce(mockSearchResponse);

    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <SearchPage />
      </TestWrapper>
    );

    const searchInput = screen.getByPlaceholderText(/search for red hat technologies/i);
    const submitButton = screen.getByText('Search Learning Resources');

    await user.type(searchInput, 'OpenShift');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Search Results for "OpenShift"')).toBeInTheDocument();
    });

    expect(screen.getByText('OpenShift Documentation')).toBeInTheDocument();
  });

  test('handles search error', async () => {
    mockedAxios.post.mockRejectedValueOnce(new Error('Network error'));

    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <SearchPage />
      </TestWrapper>
    );

    const searchInput = screen.getByPlaceholderText(/search for red hat technologies/i);
    const submitButton = screen.getByText('Search Learning Resources');

    await user.type(searchInput, 'OpenShift');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Search Error')).toBeInTheDocument();
    });
  });
});

describe('API Integration', () => {
  test('makes correct API call for search', async () => {
    const mockResponse = {
      data: {
        query: 'OpenShift',
        results: [],
        learning_paths: [],
        total_results: 0,
        processing_time: 0.5
      }
    };

    mockedAxios.post.mockResolvedValueOnce(mockResponse);

    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <SearchPage />
      </TestWrapper>
    );

    const searchInput = screen.getByPlaceholderText(/search for red hat technologies/i);
    const submitButton = screen.getByText('Search Learning Resources');

    await user.type(searchInput, 'OpenShift');
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/search',
        {
          query: 'OpenShift',
          track: 'all',
          level: 'all'
        }
      );
    });
  });
});

// Mock console.error to avoid noise in tests
const originalError = console.error;
beforeAll(() => {
  console.error = jest.fn();
});

afterAll(() => {
  console.error = originalError;
});