import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth headers if needed
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common errors
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      if (status === 401) {
        // Unauthorized - clear auth token
        localStorage.removeItem('authToken');
        // Optionally redirect to login
      } else if (status === 500) {
        // Server error
        console.error('Server error:', data);
      }
      
      // Return a more user-friendly error message
      const errorMessage = data?.detail || data?.message || 'An error occurred';
      error.message = errorMessage;
    } else if (error.request) {
      // Network error
      error.message = 'Network error. Please check your connection.';
    }
    
    return Promise.reject(error);
  }
);

// API functions
export const searchLearningResources = async (searchParams) => {
  try {
    const response = await api.post('/search', searchParams);
    return response.data;
  } catch (error) {
    console.error('Search API error:', error);
    throw error;
  }
};

export const getLearningTracks = async () => {
  try {
    const response = await api.get('/tracks');
    return response.data;
  } catch (error) {
    console.error('Learning tracks API error:', error);
    throw error;
  }
};

export const getAvailableModels = async () => {
  try {
    const response = await api.get('/models');
    return response.data;
  } catch (error) {
    console.error('Models API error:', error);
    throw error;
  }
};

export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health check API error:', error);
    throw error;
  }
};

// Utility functions for API data processing
export const formatSearchResults = (results) => {
  if (!Array.isArray(results)) return [];
  
  return results.map(result => ({
    ...result,
    // Ensure all required fields exist
    title: result.title || 'Untitled',
    url: result.url || '#',
    description: result.description || 'No description available',
    source: result.source || 'unknown',
    relevance_score: result.relevance_score || 0,
    track: result.track || 'administrator',
    level: result.level || 'beginner'
  }));
};

export const formatLearningPaths = (paths) => {
  if (!Array.isArray(paths)) return [];
  
  return paths.map(path => ({
    ...path,
    // Ensure all required fields exist
    track: path.track || 'administrator',
    level: path.level || 'beginner',
    steps: path.steps || [],
    estimated_duration: path.estimated_duration || 'Not specified',
    prerequisites: path.prerequisites || []
  }));
};

// Error handling utilities
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error
    return {
      type: 'server_error',
      message: error.message || 'Server error occurred',
      status: error.response.status,
      details: error.response.data
    };
  } else if (error.request) {
    // Network error
    return {
      type: 'network_error',
      message: 'Unable to connect to the server. Please check your internet connection.',
      details: error.request
    };
  } else {
    // Other error
    return {
      type: 'unknown_error',
      message: error.message || 'An unexpected error occurred',
      details: error
    };
  }
};

// Cache utilities for better performance
export const cacheKey = (endpoint, params = {}) => {
  return `api_cache_${endpoint}_${JSON.stringify(params)}`;
};

export const getCachedData = (key, maxAge = 5 * 60 * 1000) => { // 5 minutes default
  try {
    const cached = localStorage.getItem(key);
    if (!cached) return null;
    
    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp > maxAge) {
      localStorage.removeItem(key);
      return null;
    }
    
    return data;
  } catch (error) {
    localStorage.removeItem(key);
    return null;
  }
};

export const setCachedData = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify({
      data,
      timestamp: Date.now()
    }));
  } catch (error) {
    console.warn('Failed to cache data:', error);
  }
};

// Enhanced search function with caching
export const searchWithCache = async (searchParams) => {
  const key = cacheKey('search', searchParams);
  const cached = getCachedData(key);
  
  if (cached) {
    return cached;
  }
  
  try {
    const data = await searchLearningResources(searchParams);
    setCachedData(key, data);
    return data;
  } catch (error) {
    throw error;
  }
};

export default api;