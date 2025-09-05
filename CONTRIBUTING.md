# Contributing to Red Hat Learning Paths

Thank you for your interest in contributing to the Red Hat Learning Paths project! This document provides guidelines and information for contributors.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Contributing Guidelines](#contributing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Issue Guidelines](#issue-guidelines)
- [Coding Standards](#coding-standards)
- [Testing Requirements](#testing-requirements)
- [Documentation](#documentation)
- [Community](#community)

## 🤝 Code of Conduct

This project adheres to a Code of Conduct that we expect all contributors to follow:

- **Be respectful**: Treat everyone with respect and courtesy
- **Be inclusive**: Welcome newcomers and help them get started
- **Be collaborative**: Work together to improve the project
- **Be constructive**: Provide helpful feedback and suggestions
- **Be professional**: Maintain a professional attitude in all interactions

## 🚀 Getting Started

### Before You Start

1. **Check existing issues**: Look through [existing issues](https://github.com/your-repo/issues) to see if your idea or bug has already been reported
2. **Read the README**: Familiarize yourself with the project by reading the [README.md](README.md)
3. **Understand the architecture**: Review the system architecture and technology stack

### Types of Contributions

We welcome various types of contributions:

- 🐛 **Bug fixes**: Fix issues and improve stability
- ✨ **New features**: Add new functionality
- 📚 **Documentation**: Improve or add documentation
- 🧪 **Tests**: Add or improve test coverage
- 🎨 **UI/UX improvements**: Enhance user experience
- 🔧 **Performance optimizations**: Improve application performance
- 🌐 **Accessibility**: Make the application more accessible

## 🛠️ Development Setup

### Prerequisites

- Podman 4.0+
- Python 3.9+ (for backend development)
- Node.js 18+ (for frontend development)
- Git

### Setup Instructions

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/your-username/redhat-learning-paths.git
   cd redhat-learning-paths
   ```

2. **Set up the development environment**
   ```bash
   bash scripts/setup.sh
   ```

3. **Start the development environment**
   ```bash
   # For full application
   bash scripts/deploy.sh
   
   # OR for component development
   # Backend only
   cd backend && uvicorn main:app --reload
   
   # Frontend only  
   cd frontend && npm start
   ```

4. **Verify your setup**
   ```bash
   curl http://localhost:30000/health  # Frontend
   curl http://localhost:30001/health  # Backend
   ```

## 📝 Contributing Guidelines

### Branching Strategy

- **main**: Production-ready code
- **develop**: Integration branch for features
- **feature/**: New features (`feature/search-improvements`)
- **bugfix/**: Bug fixes (`bugfix/search-error-handling`)
- **hotfix/**: Critical fixes for production (`hotfix/security-patch`)

### Workflow

1. **Create an issue** (if one doesn't exist)
2. **Fork the repository**
3. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
4. **Make your changes**
5. **Write tests**
6. **Run the test suite**
7. **Commit your changes**
8. **Push to your fork**
9. **Create a Pull Request**

### Commit Message Format

Use conventional commit messages:

```
type(scope): description

[optional body]

[optional footer]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(search): add advanced filtering options
fix(api): handle timeout errors in Ollama integration
docs(readme): update installation instructions
test(frontend): add unit tests for SearchForm component
```

## 🔄 Pull Request Process

### Before Submitting

1. **Update your branch**
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Run tests**
   ```bash
   # Backend tests
   cd backend && pytest
   
   # Frontend tests
   cd frontend && npm test
   
   # E2E tests
   cd frontend && npx playwright test
   ```

3. **Check code quality**
   ```bash
   # Backend linting
   cd backend && black . && isort . && flake8 .
   
   # Frontend linting
   cd frontend && npm run lint
   ```

### Pull Request Template

```markdown
## Description
Brief description of the changes

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## Testing
- [ ] I have added tests that prove my fix is effective or that my feature works
- [ ] New and existing unit tests pass locally with my changes
- [ ] I have tested the changes manually

## Screenshots (if applicable)
Add screenshots to help explain your changes

## Checklist
- [ ] My code follows the style guidelines of this project
- [ ] I have performed a self-review of my own code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] I have made corresponding changes to the documentation
- [ ] My changes generate no new warnings
```

### Review Process

1. **Automated checks**: All CI checks must pass
2. **Code review**: At least one maintainer must review
3. **Testing**: Manual testing may be required for UI changes
4. **Documentation**: Documentation updates must be included for new features

## 🐛 Issue Guidelines

### Bug Reports

Use the bug report template and include:

- **Environment**: OS, Podman version, browser
- **Steps to reproduce**: Detailed steps
- **Expected behavior**: What should happen
- **Actual behavior**: What actually happens
- **Screenshots**: If applicable
- **Additional context**: Any other relevant information

### Feature Requests

Use the feature request template and include:

- **Problem description**: What problem does this solve?
- **Proposed solution**: How should this work?
- **Alternatives considered**: Other approaches considered
- **Additional context**: Any other relevant information

### Labels

We use labels to categorize issues:

- `bug`: Something isn't working
- `enhancement`: New feature or request
- `documentation`: Improvements or additions to documentation
- `good first issue`: Good for newcomers
- `help wanted`: Extra attention is needed
- `priority/high`: High priority
- `priority/medium`: Medium priority
- `priority/low`: Low priority

## 📏 Coding Standards

### Python (Backend)

- **Style Guide**: Follow PEP 8
- **Formatter**: Use Black with default settings
- **Import Sorting**: Use isort
- **Linting**: Use flake8
- **Type Hints**: Use type hints for function signatures
- **Docstrings**: Use Google-style docstrings

Example:
```python
def search_learning_resources(query: str, filters: Optional[Dict[str, Any]] = None) -> List[SearchResult]:
    """
    Search for learning resources across multiple sources.
    
    Args:
        query: Search query string
        filters: Optional filters to apply
        
    Returns:
        List of search results
        
    Raises:
        ValueError: If query is empty
    """
    if not query.strip():
        raise ValueError("Query cannot be empty")
    # Implementation...
```

### JavaScript/React (Frontend)

- **Style Guide**: Follow Airbnb JavaScript Style Guide
- **Formatter**: Use Prettier
- **Linting**: Use ESLint with React configuration
- **Components**: Use functional components with hooks
- **Props**: Use PropTypes or TypeScript for type checking

Example:
```javascript
import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';

const SearchForm = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');
  
  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  }, [query, onSearch]);
  
  return (
    <form onSubmit={handleSubmit}>
      {/* Component implementation */}
    </form>
  );
};

SearchForm.propTypes = {
  onSearch: PropTypes.func.isRequired,
  isLoading: PropTypes.bool.isRequired,
};

export default SearchForm;
```

### File Organization

```
redhat-learning-paths/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── database.py          # Database models and operations
│   ├── search_engines.py    # Search engine implementations
│   ├── test_*.py           # Test files
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── utils/          # Utility functions
│   │   └── tests/          # Test files
│   └── package.json        # Node.js dependencies
├── database/
│   └── init.sql            # Database schema
├── scripts/
│   ├── build.sh            # Build script
│   ├── deploy.sh           # Deployment script
│   └── setup.sh            # Setup script
└── docs/                   # Documentation
```

## 🧪 Testing Requirements

### Backend Testing

- **Unit Tests**: Test individual functions and classes
- **Integration Tests**: Test API endpoints
- **Coverage**: Maintain 80%+ code coverage

```bash
cd backend

# Run tests
pytest

# Run with coverage
pytest --cov=. --cov-report=html

# Run specific test
pytest test_main.py::TestSearchAPI::test_search_endpoint -v
```

### Frontend Testing

- **Unit Tests**: Test components and utilities
- **Integration Tests**: Test user interactions
- **E2E Tests**: Test complete user workflows
- **Coverage**: Maintain 70%+ code coverage

```bash
cd frontend

# Run unit tests
npm test

# Run with coverage
npm test -- --coverage --watchAll=false

# Run E2E tests
npx playwright test

# Run E2E tests with UI
npx playwright test --ui
```

### Test Guidelines

1. **Write tests first**: Consider TDD approach
2. **Test behavior, not implementation**: Focus on what the code does
3. **Use descriptive test names**: Make test intent clear
4. **Keep tests simple**: One assertion per test when possible
5. **Mock external dependencies**: Use mocks for API calls, databases

## 📚 Documentation

### Code Documentation

- **Python**: Use Google-style docstrings
- **JavaScript**: Use JSDoc comments
- **README**: Keep README up to date
- **API Docs**: Document API endpoints

### Documentation Standards

- **Clear and concise**: Use simple language
- **Examples**: Provide code examples
- **Up to date**: Keep documentation current
- **Searchable**: Use consistent terminology

### Adding Documentation

1. **Code comments**: Explain complex logic
2. **Function documentation**: Document parameters and return values
3. **README updates**: Update for new features
4. **API documentation**: Document new endpoints

## 👥 Community

### Communication Channels

- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: General questions and discussions
- **Pull Requests**: Code review and collaboration

### Getting Help

- **Documentation**: Check the README and documentation first
- **Issues**: Search existing issues for solutions
- **Discussions**: Ask questions in GitHub Discussions
- **Maintainers**: Tag maintainers for urgent issues

### Helping Others

- **Answer questions**: Help other contributors
- **Review pull requests**: Provide constructive feedback
- **Improve documentation**: Add examples and clarifications
- **Welcome newcomers**: Help new contributors get started

## 🏆 Recognition

We appreciate all contributions! Contributors will be:

- **Listed in CONTRIBUTORS.md**: All contributors are recognized
- **Mentioned in release notes**: Significant contributions are highlighted
- **Invited to maintainer team**: Regular contributors may be invited to join

## 📞 Contact

- **Project Maintainers**: @maintainer1, @maintainer2
- **Security Issues**: See [SECURITY.md](SECURITY.md)
- **General Questions**: Use GitHub Discussions

---

Thank you for contributing to Red Hat Learning Paths! 🎉