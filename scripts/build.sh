#!/bin/bash

# Red Hat Learning Paths Build Script
# This script builds all container images using Podman

set -e

echo "🔨 Building Red Hat Learning Paths Application..."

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

# Check if podman is installed
if ! command -v podman &> /dev/null; then
    print_error "Podman is not installed. Please install Podman first."
    exit 1
fi

print_success "Podman found: $(podman --version)"

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" &> /dev/null && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

print_status "Project root: $PROJECT_ROOT"

# Build backend image
print_status "Building backend image..."
cd "$PROJECT_ROOT/backend"

if podman build -t redhat-learning-paths-backend:latest -f Containerfile .; then
    print_success "Backend image built successfully"
else
    print_error "Failed to build backend image"
    exit 1
fi

# Build frontend image
print_status "Building frontend image..."
cd "$PROJECT_ROOT/frontend"

if podman build -t redhat-learning-paths-frontend:latest -f Containerfile .; then
    print_success "Frontend image built successfully"
else
    print_error "Failed to build frontend image"
    exit 1
fi

# Return to project root
cd "$PROJECT_ROOT"

# Pull required external images
print_status "Pulling required external images..."

images=(
    "docker.io/postgres:15-alpine"
    "docker.io/ollama/ollama:latest"
)

for image in "${images[@]}"; do
    print_status "Pulling $image..."
    if podman pull "$image"; then
        print_success "Successfully pulled $image"
    else
        print_warning "Failed to pull $image, continuing..."
    fi
done

# List all images
print_status "Available images:"
podman images | grep -E "(redhat-learning-paths|postgres|ollama)"

print_success "Build completed successfully!"
print_status "To run the application, use: podman play kube podman-pod.yaml"
print_status "Access the application at: http://localhost:30000"