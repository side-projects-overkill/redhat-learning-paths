#!/bin/bash

# Red Hat Learning Paths Setup Script
# This script sets up the development environment and initializes the application

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

echo "🚀 Setting up Red Hat Learning Paths Application..."

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" &> /dev/null && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

print_status "Project root: $PROJECT_ROOT"
cd "$PROJECT_ROOT"

# Check prerequisites
print_status "Checking prerequisites..."

# Check Podman
if ! command -v podman &> /dev/null; then
    print_error "Podman is not installed. Please install Podman first."
    echo "For RHEL/Fedora: sudo dnf install podman"
    echo "For Ubuntu: sudo apt install podman"
    echo "For macOS: brew install podman"
    exit 1
fi

print_success "Podman found: $(podman --version)"

# Check Python (for backend development)
if command -v python3 &> /dev/null; then
    print_success "Python found: $(python3 --version)"
else
    print_warning "Python3 not found. Install it for local development."
fi

# Check Node.js (for frontend development)
if command -v node &> /dev/null; then
    print_success "Node.js found: $(node --version)"
else
    print_warning "Node.js not found. Install it for local development."
fi

# Create necessary directories
print_status "Creating project directories..."
mkdir -p logs data postgres_data ollama_data

# Make scripts executable
print_status "Making scripts executable..."
chmod +x scripts/*.sh

# Initialize Ollama model download
print_status "Setting up Ollama model..."
if podman ps --format "{{.Names}}" | grep -q ollama; then
    print_status "Ollama container is already running"
else
    print_status "Starting Ollama container to download model..."
    
    # Start Ollama container temporarily
    podman run -d --name ollama-temp \
        -p 11434:11434 \
        -v ollama_data:/root/.ollama \
        docker.io/ollama/ollama:latest
    
    # Wait for Ollama to start
    sleep 10
    
    # Download the model
    print_status "Downloading Ollama model (this may take a while)..."
    if podman exec ollama-temp ollama pull llama3.1; then
        print_success "Model downloaded successfully"
    else
        print_warning "Failed to download model, will try again when running the app"
    fi
    
    # Stop and remove temporary container
    podman stop ollama-temp || true
    podman rm ollama-temp || true
fi

# Build images
print_status "Building application images..."
bash scripts/build.sh

# Create .env file for development
if [ ! -f ".env" ]; then
    print_status "Creating .env file..."
    cat > .env << EOF
# Red Hat Learning Paths Environment Configuration

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/redhat_learning_paths

# Ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1

# API
API_URL=http://localhost:8000

# Development settings
ENVIRONMENT=development
DEBUG=true
EOF
    print_success ".env file created"
else
    print_status ".env file already exists"
fi

# Setup git hooks (if git repo)
if [ -d ".git" ]; then
    print_status "Setting up git hooks..."
    mkdir -p .git/hooks
    
    # Pre-commit hook
    cat > .git/hooks/pre-commit << 'EOF'
#!/bin/bash
# Run tests before commit
echo "Running pre-commit checks..."

# Check if backend tests exist and run them
if [ -f "backend/test_main.py" ]; then
    echo "Running backend tests..."
    cd backend && python -m pytest || exit 1
    cd ..
fi

# Check if frontend tests exist and run them
if [ -f "frontend/package.json" ] && [ -d "frontend/src" ]; then
    echo "Running frontend tests..."
    cd frontend && npm test -- --watchAll=false || exit 1
    cd ..
fi

echo "Pre-commit checks passed!"
EOF
    chmod +x .git/hooks/pre-commit
    print_success "Git hooks configured"
fi

print_success "Setup completed successfully!"
echo
print_status "Next steps:"
echo "1. Run the application: podman play kube podman-pod.yaml"
echo "2. Access the frontend at: http://localhost:30000"
echo "3. Access the API at: http://localhost:30001"
echo "4. Check health: curl http://localhost:30001/health"
echo
print_status "For development:"
echo "1. Backend: cd backend && python -m uvicorn main:app --reload"
echo "2. Frontend: cd frontend && npm start"
echo
print_warning "Note: Make sure to configure your Ollama model preference in the application"