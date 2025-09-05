import pytest
import asyncio
from httpx import AsyncClient
from fastapi.testclient import TestClient
from unittest.mock import AsyncMock, patch, MagicMock
import json

from main import app, ollama_client, search_engine, path_generator

# Test client
client = TestClient(app)

class TestAPI:
    """Test FastAPI endpoints"""
    
    def test_root_endpoint(self):
        """Test root endpoint"""
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "version" in data
    
    def test_health_endpoint(self):
        """Test health check endpoint"""
        with patch.object(ollama_client, 'generate', return_value="test"):
            response = client.get("/health")
            assert response.status_code == 200
            data = response.json()
            assert data["status"] == "healthy"
            assert "timestamp" in data
            assert "services" in data
    
    def test_health_endpoint_ollama_failure(self):
        """Test health check when Ollama is down"""
        with patch.object(ollama_client, 'generate', side_effect=Exception("Connection failed")):
            response = client.get("/health")
            assert response.status_code == 200
            data = response.json()
            assert data["status"] == "healthy"
            assert data["services"]["ollama"] == "unhealthy"
    
    def test_tracks_endpoint(self):
        """Test learning tracks endpoint"""
        response = client.get("/tracks")
        assert response.status_code == 200
        data = response.json()
        assert "administrator" in data
        assert "developer" in data
        assert "courses" in data["administrator"]
        assert "courses" in data["developer"]
    
    @patch('main.ollama_client.generate')
    @patch('main.search_engine.search_all')
    def test_search_endpoint(self, mock_search, mock_ollama):
        """Test search endpoint"""
        # Mock search results
        mock_search.return_value = [
            {
                "title": "OpenShift Documentation",
                "url": "https://docs.openshift.com",
                "description": "Official OpenShift documentation",
                "source": "redhat"
            }
        ]
        
        # Mock Ollama responses
        mock_ollama.side_effect = [
            '{"track": "administrator", "level": "beginner", "relevance_score": 0.9}',
            '{"steps": [{"title": "Step 1", "description": "Learn basics", "duration": "1 week"}], "estimated_duration": "4 weeks", "prerequisites": ["Basic Linux"]}'
        ]
        
        search_data = {
            "query": "OpenShift",
            "track": "all",
            "level": "all"
        }
        
        response = client.post("/search", json=search_data)
        assert response.status_code == 200
        
        data = response.json()
        assert data["query"] == "OpenShift"
        assert "results" in data
        assert "learning_paths" in data
        assert data["total_results"] > 0
        assert "processing_time" in data
    
    def test_search_endpoint_invalid_data(self):
        """Test search endpoint with invalid data"""
        response = client.post("/search", json={})
        assert response.status_code == 422  # Validation error
    
    def test_search_endpoint_empty_query(self):
        """Test search endpoint with empty query"""
        search_data = {
            "query": "",
            "track": "all",
            "level": "all"
        }
        
        response = client.post("/search", json=search_data)
        assert response.status_code == 422  # Validation error

class TestOllamaClient:
    """Test Ollama client functionality"""
    
    @pytest.mark.asyncio
    async def test_ollama_generate_success(self):
        """Test successful Ollama generation"""
        mock_response = MagicMock()
        mock_response.json.return_value = {"response": "Test response"}
        mock_response.raise_for_status.return_value = None
        
        with patch('httpx.AsyncClient') as mock_client:
            mock_client.return_value.__aenter__.return_value.post = AsyncMock(return_value=mock_response)
            
            result = await ollama_client.generate("Test prompt")
            assert result == "Test response"
    
    @pytest.mark.asyncio
    async def test_ollama_generate_failure(self):
        """Test Ollama generation failure"""
        with patch('httpx.AsyncClient') as mock_client:
            mock_client.return_value.__aenter__.return_value.post = AsyncMock(side_effect=Exception("Connection error"))
            
            result = await ollama_client.generate("Test prompt")
            assert result == ""

class TestSearchEngine:
    """Test search engine functionality"""
    
    @pytest.mark.asyncio
    async def test_search_all(self):
        """Test search across all sources"""
        with patch.object(search_engine, 'sources') as mock_sources:
            # Mock individual search functions
            mock_google = AsyncMock(return_value=[{"title": "Google Result", "source": "google"}])
            mock_youtube = AsyncMock(return_value=[{"title": "YouTube Result", "source": "youtube"}])
            mock_udemy = AsyncMock(return_value=[{"title": "Udemy Result", "source": "udemy"}])
            mock_redhat = AsyncMock(return_value=[{"title": "Red Hat Result", "source": "redhat"}])
            
            mock_sources.items.return_value = [
                ("google", mock_google),
                ("youtube", mock_youtube),
                ("udemy", mock_udemy),
                ("redhat", mock_redhat)
            ]
            
            results = await search_engine.search_all("OpenShift")
            
            assert len(results) == 4
            assert any(r["source"] == "google" for r in results)
            assert any(r["source"] == "youtube" for r in results)
            assert any(r["source"] == "udemy" for r in results)
            assert any(r["source"] == "redhat" for r in results)

class TestLearningPathGenerator:
    """Test learning path generation"""
    
    @pytest.mark.asyncio
    async def test_categorize_results(self):
        """Test result categorization"""
        mock_results = [
            {
                "title": "OpenShift Administration Guide",
                "description": "Learn to administer OpenShift clusters",
                "source": "redhat"
            },
            {
                "title": "Building Apps with OpenShift",
                "description": "Develop applications on OpenShift",
                "source": "youtube"
            }
        ]
        
        with patch.object(path_generator.ollama, 'generate') as mock_generate:
            mock_generate.side_effect = [
                '{"track": "administrator", "level": "intermediate", "relevance_score": 0.9}',
                '{"track": "developer", "level": "beginner", "relevance_score": 0.8}'
            ]
            
            results = await path_generator.categorize_results(mock_results, "OpenShift")
            
            assert len(results) == 2
            assert results[0].track in ["administrator", "developer"]
            assert results[0].level in ["beginner", "intermediate", "advanced"]
            assert 0 <= results[0].relevance_score <= 1
    
    @pytest.mark.asyncio
    async def test_generate_learning_paths(self):
        """Test learning path generation"""
        mock_results = [
            MagicMock(track="administrator", level="beginner", title="Test Course", description="Test Description")
        ]
        
        with patch.object(path_generator.ollama, 'generate') as mock_generate:
            mock_generate.return_value = '''
            {
                "steps": [
                    {"title": "Step 1", "description": "Learn basics", "duration": "1 week"},
                    {"title": "Step 2", "description": "Practice", "duration": "2 weeks"}
                ],
                "estimated_duration": "4 weeks",
                "prerequisites": ["Basic Linux knowledge"]
            }
            '''
            
            paths = await path_generator.generate_learning_paths("OpenShift", mock_results)
            
            assert len(paths) > 0
            for path in paths:
                assert path.track in ["administrator", "developer"]
                assert path.level in ["beginner", "intermediate", "advanced"]
                assert isinstance(path.steps, list)
                assert isinstance(path.prerequisites, list)

class TestDataValidation:
    """Test data validation and error handling"""
    
    def test_search_query_validation(self):
        """Test SearchQuery model validation"""
        from main import SearchQuery
        
        # Valid query
        query = SearchQuery(query="OpenShift", track="administrator", level="beginner")
        assert query.query == "OpenShift"
        assert query.track == "administrator"
        assert query.level == "beginner"
        
        # Invalid track
        with pytest.raises(ValueError):
            SearchQuery(query="test", track="invalid", level="beginner")
    
    def test_search_result_validation(self):
        """Test SearchResult model validation"""
        from main import SearchResult
        
        # Valid result
        result = SearchResult(
            title="Test Course",
            url="https://example.com",
            description="Test description",
            source="redhat",
            relevance_score=0.9,
            track="administrator",
            level="beginner"
        )
        assert result.title == "Test Course"
        assert result.relevance_score == 0.9
        
        # Invalid relevance score
        with pytest.raises(ValueError):
            SearchResult(
                title="Test",
                url="https://example.com",
                description="Test",
                source="redhat",
                relevance_score=1.5,  # > 1.0
                track="administrator",
                level="beginner"
            )

class TestIntegration:
    """Integration tests"""
    
    @patch('main.ollama_client.generate')
    @patch('main.search_engine.search_all')
    def test_full_search_flow(self, mock_search, mock_ollama):
        """Test complete search flow"""
        # Mock search results
        mock_search.return_value = [
            {
                "title": "OpenShift Container Platform Documentation",
                "url": "https://docs.openshift.com/container-platform/",
                "description": "Complete guide to OpenShift Container Platform",
                "source": "redhat"
            },
            {
                "title": "OpenShift Tutorial on YouTube",
                "url": "https://youtube.com/watch?v=example",
                "description": "Video tutorial for OpenShift beginners",
                "source": "youtube"
            }
        ]
        
        # Mock Ollama responses for categorization
        mock_ollama.side_effect = [
            '{"track": "administrator", "level": "intermediate", "relevance_score": 0.95}',
            '{"track": "administrator", "level": "beginner", "relevance_score": 0.85}',
            # Learning path generation responses
            '{"steps": [{"title": "OpenShift Basics", "description": "Learn OpenShift fundamentals", "duration": "2 weeks"}], "estimated_duration": "6 weeks", "prerequisites": ["Linux basics"]}',
            '{"steps": [{"title": "Advanced OpenShift", "description": "Advanced OpenShift topics", "duration": "3 weeks"}], "estimated_duration": "8 weeks", "prerequisites": ["OpenShift basics"]}'
        ]
        
        search_data = {
            "query": "OpenShift",
            "track": "all",
            "level": "all"
        }
        
        response = client.post("/search", json=search_data)
        assert response.status_code == 200
        
        data = response.json()
        assert data["query"] == "OpenShift"
        assert len(data["results"]) == 2
        assert len(data["learning_paths"]) >= 1
        assert data["total_results"] == 2
        assert data["processing_time"] > 0
        
        # Verify result structure
        for result in data["results"]:
            assert "title" in result
            assert "url" in result
            assert "description" in result
            assert "source" in result
            assert "relevance_score" in result
            assert "track" in result
            assert "level" in result
        
        # Verify learning path structure
        for path in data["learning_paths"]:
            assert "track" in path
            assert "level" in path
            assert "steps" in path
            assert "estimated_duration" in path
            assert "prerequisites" in path

# Fixtures for testing
@pytest.fixture
def mock_database():
    """Mock database session"""
    return MagicMock()

@pytest.fixture
def sample_search_results():
    """Sample search results for testing"""
    return [
        {
            "title": "Red Hat OpenShift Container Platform Documentation",
            "url": "https://docs.openshift.com/container-platform/4.13/",
            "description": "Official documentation for OpenShift Container Platform",
            "source": "redhat"
        },
        {
            "title": "OpenShift Origin Tutorial",
            "url": "https://www.youtube.com/watch?v=example",
            "description": "Getting started with OpenShift Origin",
            "source": "youtube"
        },
        {
            "title": "Complete OpenShift Course",
            "url": "https://www.udemy.com/course/openshift-course/",
            "description": "Master OpenShift from beginner to advanced",
            "source": "udemy"
        }
    ]

if __name__ == "__main__":
    pytest.main([__file__, "-v"])