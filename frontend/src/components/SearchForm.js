import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';

const SearchForm = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');
  const [track, setTrack] = useState('all');
  const [level, setLevel] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch({ query: query.trim(), track, level });
    }
  };

  const quickSearches = [
    'OpenShift',
    'RHEL',
    'Podman',
    'Kubernetes',
    'Containers',
    'Ansible'
  ];

  const handleQuickSearch = (searchTerm) => {
    setQuery(searchTerm);
    onSearch({ query: searchTerm, track, level });
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Main search bar */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for Red Hat technologies, courses, or certifications..."
            className="w-full pl-12 pr-4 py-4 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-redhat-500 focus:border-transparent shadow-lg"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="absolute inset-y-0 right-0 pr-4 flex items-center"
          >
            <Filter className={`h-5 w-5 ${showFilters ? 'text-redhat-500' : 'text-gray-400'} hover:text-redhat-500 transition-colors`} />
          </button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-4 border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Learning Track
                </label>
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-redhat-500 focus:border-transparent"
                >
                  <option value="all">All Tracks</option>
                  <option value="administrator">Administrator Track</option>
                  <option value="developer">Developer Track</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Skill Level
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-redhat-500 focus:border-transparent"
                >
                  <option value="all">All Levels</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Search button */}
        <div className="flex justify-center">
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="btn-primary px-8 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="loading-spinner"></div>
                <span>Searching...</span>
              </div>
            ) : (
              'Search Learning Resources'
            )}
          </button>
        </div>
      </form>

      {/* Quick search suggestions */}
      <div className="mt-8">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Popular searches:</h3>
        <div className="flex flex-wrap gap-2">
          {quickSearches.map((term) => (
            <button
              key={term}
              onClick={() => handleQuickSearch(term)}
              disabled={isLoading}
              className="px-4 py-2 bg-white border border-gray-300 rounded-full text-sm font-medium text-gray-700 hover:bg-redhat-50 hover:border-redhat-300 hover:text-redhat-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {term}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchForm;