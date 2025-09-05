import React, { useState } from 'react';
import { ExternalLink, Clock, Award, Filter, Star } from 'lucide-react';

const SearchResults = ({ results, learningPaths, query, isLoading }) => {
  const [activeTab, setActiveTab] = useState('results');
  const [sortBy, setSortBy] = useState('relevance');
  const [filterTrack, setFilterTrack] = useState('all');
  const [filterLevel, setFilterLevel] = useState('all');

  if (isLoading) {
    return (
      <div className="w-full max-w-6xl mx-auto mt-8">
        <div className="flex items-center justify-center py-12">
          <div className="loading-spinner"></div>
          <span className="ml-3 text-gray-600">Searching and analyzing results...</span>
        </div>
      </div>
    );
  }

  if (!results?.length && !learningPaths?.length) {
    return null;
  }

  const getSourceBadgeColor = (source) => {
    const colors = {
      redhat: 'bg-redhat-100 text-redhat-800',
      google: 'bg-blue-100 text-blue-800',
      youtube: 'bg-red-100 text-red-800',
      udemy: 'bg-purple-100 text-purple-800'
    };
    return colors[source] || 'bg-gray-100 text-gray-800';
  };

  const getTrackBadgeClass = (track) => {
    return track === 'administrator' ? 'badge-admin' : 'badge-dev';
  };

  const getLevelBadgeClass = (level) => {
    const classes = {
      beginner: 'badge-beginner',
      intermediate: 'badge-intermediate',
      advanced: 'badge-advanced'
    };
    return classes[level] || 'badge-beginner';
  };

  const filteredResults = results?.filter(result => {
    if (filterTrack !== 'all' && result.track !== filterTrack) return false;
    if (filterLevel !== 'all' && result.level !== filterLevel) return false;
    return true;
  }) || [];

  const sortedResults = [...filteredResults].sort((a, b) => {
    if (sortBy === 'relevance') return b.relevance_score - a.relevance_score;
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    if (sortBy === 'source') return a.source.localeCompare(b.source);
    return 0;
  });

  const filteredPaths = learningPaths?.filter(path => {
    if (filterTrack !== 'all' && path.track !== filterTrack) return false;
    if (filterLevel !== 'all' && path.level !== filterLevel) return false;
    return true;
  }) || [];

  return (
    <div className="w-full max-w-6xl mx-auto mt-8">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Search Results for "{query}"
        </h2>
        <p className="text-gray-600">
          Found {results?.length || 0} resources and {learningPaths?.length || 0} learning paths
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('results')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'results'
                ? 'border-redhat-500 text-redhat-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Search Results ({results?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('paths')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'paths'
                ? 'border-redhat-500 text-redhat-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Learning Paths ({learningPaths?.length || 0})
          </button>
        </nav>
      </div>

      {/* Filters and Sort */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6 flex flex-wrap gap-4 items-center">
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Filters:</span>
        </div>
        
        <select
          value={filterTrack}
          onChange={(e) => setFilterTrack(e.target.value)}
          className="px-3 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-redhat-500"
        >
          <option value="all">All Tracks</option>
          <option value="administrator">Administrator</option>
          <option value="developer">Developer</option>
        </select>

        <select
          value={filterLevel}
          onChange={(e) => setFilterLevel(e.target.value)}
          className="px-3 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-redhat-500"
        >
          <option value="all">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>

        {activeTab === 'results' && (
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-redhat-500"
          >
            <option value="relevance">Sort by Relevance</option>
            <option value="title">Sort by Title</option>
            <option value="source">Sort by Source</option>
          </select>
        )}
      </div>

      {/* Content */}
      {activeTab === 'results' && (
        <div className="space-y-4">
          {sortedResults.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No results match your current filters.</p>
            </div>
          ) : (
            sortedResults.map((result, index) => (
              <div key={index} className="search-result">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 hover:text-redhat-600">
                        <a
                          href={result.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-1"
                        >
                          <span>{result.title}</span>
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </h3>
                    </div>
                    
                    <p className="text-gray-600 mb-3">{result.description}</p>
                    
                    <div className="flex items-center space-x-3">
                      <span className={`badge ${getSourceBadgeColor(result.source)}`}>
                        {result.source}
                      </span>
                      <span className={`badge ${getTrackBadgeClass(result.track)}`}>
                        {result.track}
                      </span>
                      <span className={`badge ${getLevelBadgeClass(result.level)}`}>
                        {result.level}
                      </span>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600">
                          {(result.relevance_score * 100).toFixed(0)}% match
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'paths' && (
        <div className="space-y-6">
          {filteredPaths.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No learning paths match your current filters.</p>
            </div>
          ) : (
            filteredPaths.map((path, index) => (
              <div key={index} className="learning-path">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {path.track.charAt(0).toUpperCase() + path.track.slice(1)} Track - {path.level.charAt(0).toUpperCase() + path.level.slice(1)} Level
                    </h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{path.estimated_duration}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Award className="h-4 w-4" />
                        <span>{path.steps?.length || 0} steps</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <span className={`badge ${getTrackBadgeClass(path.track)}`}>
                      {path.track}
                    </span>
                    <span className={`badge ${getLevelBadgeClass(path.level)}`}>
                      {path.level}
                    </span>
                  </div>
                </div>

                {/* Prerequisites */}
                {path.prerequisites?.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Prerequisites:</h4>
                    <ul className="list-disc list-inside text-gray-600 space-y-1">
                      {path.prerequisites.map((prereq, idx) => (
                        <li key={idx}>{prereq}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Learning Steps */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-4">Learning Path:</h4>
                  <div className="space-y-4">
                    {path.steps?.map((step, stepIndex) => (
                      <div key={stepIndex} className="step-item">
                        <div className="step-number">
                          {stepIndex + 1}
                        </div>
                        <div className="flex-1">
                          <h5 className="font-semibold text-gray-900 mb-2">
                            {step.title}
                          </h5>
                          <p className="text-gray-600 mb-2">
                            {step.description}
                          </p>
                          {step.duration && (
                            <div className="flex items-center space-x-1 text-sm text-gray-500">
                              <Clock className="h-3 w-3" />
                              <span>{step.duration}</span>
                            </div>
                          )}
                          {step.resources && step.resources.length > 0 && (
                            <div className="mt-2">
                              <span className="text-sm font-medium text-gray-700">Resources:</span>
                              <ul className="list-disc list-inside text-sm text-gray-600 ml-4">
                                {step.resources.map((resource, idx) => (
                                  <li key={idx}>
                                    <a
                                      href={resource}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-redhat-600 hover:text-redhat-700 underline"
                                    >
                                      {resource}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    )) || (
                      <p className="text-gray-500 italic">No learning steps available.</p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default SearchResults;