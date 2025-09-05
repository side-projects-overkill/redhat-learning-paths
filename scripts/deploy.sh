#!/bin/bash

# Red Hat Learning Paths Deployment Script
# This script deploys the application using Podman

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

echo "🚀 Deploying Red Hat Learning Paths Application..."

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" &> /dev/null && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_ROOT"

# Parse command line arguments
REBUILD=false
CLEANUP=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --rebuild)
            REBUILD=true
            shift
            ;;
        --cleanup)
            CLEANUP=true
            shift
            ;;
        -h|--help)
            echo "Usage: $0 [OPTIONS]"
            echo "Options:"
            echo "  --rebuild    Rebuild images before deployment"
            echo "  --cleanup    Clean up existing pod before deployment"
            echo "  -h, --help   Show this help message"
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            exit 1
            ;;
    esac
done

# Check if podman is available
if ! command -v podman &> /dev/null; then
    print_error "Podman is not installed. Please install Podman first."
    exit 1
fi

# Cleanup existing pod if requested
if [ "$CLEANUP" = true ]; then
    print_status "Cleaning up existing deployment..."
    
    # Stop and remove pod
    podman pod stop redhat-learning-paths 2>/dev/null || true
    podman pod rm redhat-learning-paths 2>/dev/null || true
    
    # Remove individual containers if they exist
    containers=("redhat-learning-paths-frontend" "redhat-learning-paths-backend" "redhat-learning-paths-postgres" "redhat-learning-paths-ollama")
    for container in "${containers[@]}"; do
        podman stop "$container" 2>/dev/null || true
        podman rm "$container" 2>/dev/null || true
    done
    
    print_success "Cleanup completed"
fi

# Rebuild images if requested
if [ "$REBUILD" = true ]; then
    print_status "Rebuilding images..."
    bash scripts/build.sh
fi

# Check if images exist
print_status "Checking required images..."

required_images=(
    "localhost/redhat-learning-paths-backend:latest"
    "localhost/redhat-learning-paths-frontend:latest"
    "docker.io/postgres:15-alpine"
    "docker.io/ollama/ollama:latest"
)

missing_images=()
for image in "${required_images[@]}"; do
    if ! podman image exists "$image"; then
        missing_images+=("$image")
    fi
done

if [ ${#missing_images[@]} -gt 0 ]; then
    print_error "Missing required images:"
    for image in "${missing_images[@]}"; do
        echo "  - $image"
    done
    print_status "Run 'bash scripts/build.sh' to build missing images"
    exit 1
fi

print_success "All required images are available"

# Create persistent volumes if they don't exist
print_status "Setting up persistent storage..."

# Create volumes
podman volume create postgres-data 2>/dev/null || true
podman volume create ollama-data 2>/dev/null || true

print_success "Persistent volumes ready"

# Deploy the pod
print_status "Deploying application pod..."

if podman play kube podman-pod.yaml; then
    print_success "Pod deployed successfully"
else
    print_error "Failed to deploy pod"
    exit 1
fi

# Wait for services to be ready
print_status "Waiting for services to be ready..."

# Function to check if a service is ready
check_service() {
    local service_name=$1
    local port=$2
    local path=${3:-"/"}
    local max_attempts=30
    local attempt=1
    
    print_status "Checking $service_name..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s -f "http://localhost:$port$path" > /dev/null 2>&1; then
            print_success "$service_name is ready"
            return 0
        fi
        
        print_status "Attempt $attempt/$max_attempts: $service_name not ready yet..."
        sleep 5
        ((attempt++))
    done
    
    print_warning "$service_name is not responding after $max_attempts attempts"
    return 1
}

# Check database
print_status "Waiting for PostgreSQL..."
sleep 10  # Give PostgreSQL time to start

# Check backend API
check_service "Backend API" "30001" "/health"

# Check frontend
check_service "Frontend" "30000" "/health"

# Check Ollama
check_service "Ollama" "30003"

# Display status
print_status "Checking pod status..."
podman pod ps
echo
podman ps --pod

# Display access information
echo
print_success "🎉 Deployment completed successfully!"
echo
print_status "Access the application:"
echo "  Frontend:    http://localhost:30000"
echo "  Backend API: http://localhost:30001"
echo "  API Docs:    http://localhost:30001/docs"
echo "  Ollama:      http://localhost:30003"
echo
print_status "Health checks:"
echo "  Frontend:    curl http://localhost:30000/health"
echo "  Backend:     curl http://localhost:30001/health"
echo "  Ollama:      curl http://localhost:30003"
echo
print_status "Logs:"
echo "  Pod logs:    podman pod logs redhat-learning-paths"
echo "  Container:   podman logs <container-name>"
echo
print_status "Management:"
echo "  Stop:        podman pod stop redhat-learning-paths"
echo "  Start:       podman pod start redhat-learning-paths"
echo "  Remove:      podman pod rm redhat-learning-paths"
echo
print_warning "Note: The first time you search, Ollama may need to download models which can take several minutes."