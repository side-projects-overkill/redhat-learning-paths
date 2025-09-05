import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, BookOpen, Info } from 'lucide-react';

const Header = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <header className="bg-white shadow-lg border-b-4 border-redhat-500">
      <nav className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-redhat-500 rounded-lg flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 font-redhat">
                Red Hat Learning Paths
              </h1>
              <p className="text-xs text-gray-500">Powered by Ollama</p>
            </div>
          </Link>

          {/* Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium transition-colors duration-200 ${
                isActive('/')
                  ? 'bg-redhat-100 text-redhat-700'
                  : 'text-gray-600 hover:text-redhat-600 hover:bg-gray-100'
              }`}
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </Link>
            
            <Link
              to="/learning-paths"
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium transition-colors duration-200 ${
                isActive('/learning-paths')
                  ? 'bg-redhat-100 text-redhat-700'
                  : 'text-gray-600 hover:text-redhat-600 hover:bg-gray-100'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>Learning Paths</span>
            </Link>
            
            <Link
              to="/about"
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium transition-colors duration-200 ${
                isActive('/about')
                  ? 'bg-redhat-100 text-redhat-700'
                  : 'text-gray-600 hover:text-redhat-600 hover:bg-gray-100'
              }`}
            >
              <Info className="h-4 w-4" />
              <span>About</span>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-gray-600 hover:text-redhat-600">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div className="md:hidden border-t border-gray-200">
          <div className="py-2 space-y-1">
            <Link
              to="/"
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium ${
                isActive('/')
                  ? 'bg-redhat-100 text-redhat-700'
                  : 'text-gray-600 hover:text-redhat-600 hover:bg-gray-100'
              }`}
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </Link>
            
            <Link
              to="/learning-paths"
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium ${
                isActive('/learning-paths')
                  ? 'bg-redhat-100 text-redhat-700'
                  : 'text-gray-600 hover:text-redhat-600 hover:bg-gray-100'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>Learning Paths</span>
            </Link>
            
            <Link
              to="/about"
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium ${
                isActive('/about')
                  ? 'bg-redhat-100 text-redhat-700'
                  : 'text-gray-600 hover:text-redhat-600 hover:bg-gray-100'
              }`}
            >
              <Info className="h-4 w-4" />
              <span>About</span>
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;