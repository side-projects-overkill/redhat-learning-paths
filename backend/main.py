from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import httpx
import asyncio
import json
import os
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Red Hat Learning Paths API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://frontend:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class SearchQuery(BaseModel):
    query: str
    level: Optional[str] = "all"  # beginner, intermediate, advanced, all
    track: Optional[str] = "all"  # administrator, developer, all

class SearchResult(BaseModel):
    title: str
    url: str
    description: str
    source: str
    relevance_score: float
    track: str
    level: str

class LearningPath(BaseModel):
    track: str
    level: str
    steps: List[Dict[str, Any]]
    estimated_duration: str
    prerequisites: List[str]

class SearchResponse(BaseModel):
    query: str
    results: List[SearchResult]
    learning_paths: List[LearningPath]
    total_results: int
    processing_time: float

# Ollama client configuration
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://ollama:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.1")

class OllamaClient:
    def __init__(self, base_url: str = OLLAMA_BASE_URL):
        self.base_url = base_url
        
    async def generate(self, prompt: str, model: str = OLLAMA_MODEL) -> str:
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.base_url}/api/generate",
                    json={
                        "model": model,
                        "prompt": prompt,
                        "stream": False
                    },
                    timeout=30.0
                )
                response.raise_for_status()
                result = response.json()
                return result.get("response", "")
            except Exception as e:
                logger.error(f"Ollama generation error: {e}")
                return ""

ollama_client = OllamaClient()

# Learning track definitions
LEARNING_TRACKS = {
    "administrator": {
        "name": "Administrator Track",
        "courses": [
            {"code": "DO080", "name": "Red Hat System Administration I", "level": "beginner"},
            {"code": "DO180", "name": "Red Hat OpenShift I: Containers & Kubernetes", "level": "beginner"},
            {"code": "DO280", "name": "Red Hat OpenShift Administration I", "level": "intermediate"},
            {"code": "EX280", "name": "Red Hat Certified Specialist in OpenShift Administration", "level": "intermediate"},
            {"code": "DO380", "name": "Red Hat OpenShift Administration II", "level": "advanced"},
            {"code": "EX380", "name": "Red Hat Certified Specialist in OpenShift Administration", "level": "advanced"},
            {"code": "DO316", "name": "Managing Virtual Machines with Red Hat OpenShift Virtualization", "level": "advanced"},
            {"code": "EX316", "name": "Red Hat Certified Specialist in OpenShift Virtualization", "level": "advanced"},
            {"code": "DO336", "name": "Red Hat OpenShift Virtualization", "level": "advanced"},
            {"code": "EX336", "name": "Red Hat Certified Specialist in OpenShift Virtualization", "level": "advanced"}
        ]
    },
    "developer": {
        "name": "Developer Track",
        "courses": [
            {"code": "DO188", "name": "Red Hat OpenShift Development I: Containerizing Applications", "level": "beginner"},
            {"code": "EX188", "name": "Red Hat Certified Specialist in Containers and Kubernetes", "level": "beginner"},
            {"code": "DO288", "name": "Red Hat OpenShift Development II: Creating Microservices with Red Hat OpenShift Application Runtimes", "level": "intermediate"},
            {"code": "EX288", "name": "Red Hat Certified Specialist in OpenShift Application Development", "level": "intermediate"}
        ],
        "specializations": {
            "ai_ml": ["AI/ML with OpenShift", "Data Science on OpenShift"],
            "service_mesh": ["Red Hat OpenShift Service Mesh", "Istio Configuration"],
            "microservices": ["Microservices Architecture", "Event-Driven Development"],
            "devops": ["CI/CD Pipelines", "GitOps with ArgoCD"]
        }
    }
}

class SearchEngine:
    def __init__(self):
        self.sources = {
            "google": self._search_google,
            "youtube": self._search_youtube,
            "udemy": self._search_udemy,
            "redhat": self._search_redhat_learning
        }
    
    async def search_all(self, query: str) -> List[Dict[str, Any]]:
        """Search across all configured sources"""
        tasks = []
        for source, search_func in self.sources.items():
            tasks.append(self._safe_search(source, search_func, query))
        
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        all_results = []
        for source, result in zip(self.sources.keys(), results):
            if isinstance(result, Exception):
                logger.error(f"Error searching {source}: {result}")
                continue
            if isinstance(result, list):
                all_results.extend(result)
        
        return all_results
    
    async def _safe_search(self, source: str, search_func, query: str) -> List[Dict[str, Any]]:
        """Safely execute search function with error handling"""
        try:
            return await search_func(query)
        except Exception as e:
            logger.error(f"Error in {source} search: {e}")
            return []
    
    async def _search_google(self, query: str) -> List[Dict[str, Any]]:
        """Mock Google search - replace with actual implementation"""
        # In a real implementation, you would use Google Custom Search API
        return [
            {
                "title": f"Google: Red Hat {query} Documentation",
                "url": f"https://docs.redhat.com/{query.lower()}",
                "description": f"Official Red Hat documentation for {query}",
                "source": "google"
            },
            {
                "title": f"Google: {query} Best Practices",
                "url": f"https://access.redhat.com/articles/{query.lower()}",
                "description": f"Best practices and guidelines for {query}",
                "source": "google"
            }
        ]
    
    async def _search_youtube(self, query: str) -> List[Dict[str, Any]]:
        """Mock YouTube search - replace with actual implementation"""
        return [
            {
                "title": f"YouTube: {query} Tutorial Series",
                "url": f"https://youtube.com/watch?v={query.lower()}",
                "description": f"Comprehensive video tutorial on {query}",
                "source": "youtube"
            }
        ]
    
    async def _search_udemy(self, query: str) -> List[Dict[str, Any]]:
        """Mock Udemy search - replace with actual implementation"""
        return [
            {
                "title": f"Udemy: Complete {query} Course",
                "url": f"https://udemy.com/course/{query.lower()}",
                "description": f"Complete course covering {query} fundamentals and advanced topics",
                "source": "udemy"
            }
        ]
    
    async def _search_redhat_learning(self, query: str) -> List[Dict[str, Any]]:
        """Search Red Hat Learning platform"""
        # Priority results for Red Hat technologies
        redhat_keywords = ["openshift", "rhel", "podman", "ansible", "satellite"]
        results = []
        
        for keyword in redhat_keywords:
            if keyword.lower() in query.lower():
                results.extend([
                    {
                        "title": f"Red Hat Training: {keyword.upper()} Administration",
                        "url": f"https://www.redhat.com/en/services/training/courses/{keyword}",
                        "description": f"Official Red Hat training for {keyword}",
                        "source": "redhat"
                    },
                    {
                        "title": f"Red Hat Certification: {keyword.upper()} Specialist",
                        "url": f"https://www.redhat.com/en/services/certification/{keyword}",
                        "description": f"Red Hat certification path for {keyword}",
                        "source": "redhat"
                    }
                ])
        
        return results

search_engine = SearchEngine()

class LearningPathGenerator:
    def __init__(self, ollama_client: OllamaClient):
        self.ollama = ollama_client
    
    async def categorize_results(self, results: List[Dict[str, Any]], query: str) -> List[SearchResult]:
        """Categorize search results using Ollama"""
        categorized_results = []
        
        for result in results:
            # Use Ollama to determine track and level
            prompt = f"""
            Analyze this learning resource and categorize it:
            
            Title: {result.get('title', '')}
            Description: {result.get('description', '')}
            Source: {result.get('source', '')}
            Query: {query}
            
            Determine:
            1. Track: 'administrator' or 'developer'
            2. Level: 'beginner', 'intermediate', or 'advanced'
            3. Relevance score: 0.0 to 1.0
            
            Consider:
            - Administrator track: system administration, infrastructure, operations, deployment
            - Developer track: application development, coding, APIs, microservices
            - Beginner: introductory, basics, getting started
            - Intermediate: practical application, some experience assumed
            - Advanced: expert level, complex scenarios, specialized knowledge
            
            Respond only with JSON format:
            {{"track": "administrator|developer", "level": "beginner|intermediate|advanced", "relevance_score": 0.0-1.0}}
            """
            
            ollama_response = await self.ollama.generate(prompt)
            
            # Parse Ollama response or use defaults
            try:
                categorization = json.loads(ollama_response.strip())
                track = categorization.get("track", "administrator")
                level = categorization.get("level", "beginner")
                relevance_score = float(categorization.get("relevance_score", 0.5))
            except:
                # Default categorization
                track = "administrator" if any(keyword in result.get('title', '').lower() + result.get('description', '').lower() 
                                             for keyword in ['admin', 'system', 'infrastructure', 'ops']) else "developer"
                level = "beginner"
                relevance_score = 0.5
            
            categorized_results.append(SearchResult(
                title=result.get('title', ''),
                url=result.get('url', ''),
                description=result.get('description', ''),
                source=result.get('source', ''),
                relevance_score=relevance_score,
                track=track,
                level=level
            ))
        
        return sorted(categorized_results, key=lambda x: x.relevance_score, reverse=True)
    
    async def generate_learning_paths(self, query: str, categorized_results: List[SearchResult]) -> List[LearningPath]:
        """Generate personalized learning paths"""
        paths = []
        
        for track in ["administrator", "developer"]:
            for level in ["beginner", "intermediate", "advanced"]:
                track_results = [r for r in categorized_results if r.track == track and r.level == level]
                
                if track_results:
                    # Generate learning path using Ollama
                    prompt = f"""
                    Create a structured learning path for {track} track at {level} level for the topic: {query}
                    
                    Available resources:
                    {chr(10).join([f"- {r.title}: {r.description}" for r in track_results[:5]])}
                    
                    Create a learning path with:
                    1. 3-5 learning steps
                    2. Estimated duration
                    3. Prerequisites
                    
                    Focus on Red Hat technologies: OpenShift, RHEL, Podman, Ansible.
                    
                    Respond only with JSON format:
                    {{
                        "steps": [
                            {{"title": "Step 1", "description": "...", "resources": ["url1", "url2"], "duration": "2 weeks"}},
                            {{"title": "Step 2", "description": "...", "resources": ["url3"], "duration": "1 week"}}
                        ],
                        "estimated_duration": "6-8 weeks",
                        "prerequisites": ["Basic Linux knowledge", "Container concepts"]
                    }}
                    """
                    
                    ollama_response = await self.ollama.generate(prompt)
                    
                    try:
                        path_data = json.loads(ollama_response.strip())
                        paths.append(LearningPath(
                            track=track,
                            level=level,
                            steps=path_data.get("steps", []),
                            estimated_duration=path_data.get("estimated_duration", "4-6 weeks"),
                            prerequisites=path_data.get("prerequisites", [])
                        ))
                    except:
                        # Default learning path
                        default_steps = self._get_default_path(track, level, query)
                        paths.append(LearningPath(
                            track=track,
                            level=level,
                            steps=default_steps,
                            estimated_duration="4-6 weeks",
                            prerequisites=["Basic Linux knowledge"] if level == "beginner" else ["Intermediate Linux skills", "Container experience"]
                        ))
        
        return paths
    
    def _get_default_path(self, track: str, level: str, query: str) -> List[Dict[str, Any]]:
        """Generate default learning path when Ollama fails"""
        if track == "administrator":
            if level == "beginner":
                return [
                    {"title": "Foundation", "description": f"Learn {query} basics", "duration": "2 weeks"},
                    {"title": "Practice", "description": f"Hands-on {query} exercises", "duration": "2 weeks"},
                    {"title": "Certification Prep", "description": f"Prepare for {query} certification", "duration": "2 weeks"}
                ]
            elif level == "intermediate":
                return [
                    {"title": "Advanced Configuration", "description": f"Advanced {query} setup", "duration": "2 weeks"},
                    {"title": "Troubleshooting", "description": f"{query} problem solving", "duration": "2 weeks"},
                    {"title": "Best Practices", "description": f"{query} optimization", "duration": "1 week"}
                ]
            else:  # advanced
                return [
                    {"title": "Architecture Design", "description": f"Design {query} solutions", "duration": "3 weeks"},
                    {"title": "Automation", "description": f"Automate {query} processes", "duration": "2 weeks"},
                    {"title": "Expert Certification", "description": f"Expert level {query} certification", "duration": "3 weeks"}
                ]
        else:  # developer
            if level == "beginner":
                return [
                    {"title": "Development Basics", "description": f"Start developing with {query}", "duration": "2 weeks"},
                    {"title": "First Application", "description": f"Build your first {query} app", "duration": "2 weeks"},
                    {"title": "Deployment", "description": f"Deploy {query} applications", "duration": "1 week"}
                ]
            elif level == "intermediate":
                return [
                    {"title": "Advanced Development", "description": f"Advanced {query} development", "duration": "3 weeks"},
                    {"title": "Integration", "description": f"Integrate {query} with other services", "duration": "2 weeks"},
                    {"title": "Performance Optimization", "description": f"Optimize {query} applications", "duration": "1 week"}
                ]
            else:  # advanced
                return [
                    {"title": "Microservices Architecture", "description": f"Design {query} microservices", "duration": "3 weeks"},
                    {"title": "DevOps Integration", "description": f"CI/CD for {query} applications", "duration": "2 weeks"},
                    {"title": "Expert Development", "description": f"Expert {query} development patterns", "duration": "3 weeks"}
                ]

path_generator = LearningPathGenerator(ollama_client)

@app.get("/")
async def root():
    return {"message": "Red Hat Learning Paths API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        # Test Ollama connection
        await ollama_client.generate("test", model=OLLAMA_MODEL)
        ollama_status = "healthy"
    except:
        ollama_status = "unhealthy"
    
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "services": {
            "ollama": ollama_status
        }
    }

@app.post("/search", response_model=SearchResponse)
async def search_learning_resources(query: SearchQuery):
    """Search for learning resources and generate learning paths"""
    start_time = datetime.utcnow()
    
    try:
        # Search across all sources
        raw_results = await search_engine.search_all(query.query)
        
        # Categorize results using Ollama
        categorized_results = await path_generator.categorize_results(raw_results, query.query)
        
        # Filter by track and level if specified
        if query.track != "all":
            categorized_results = [r for r in categorized_results if r.track == query.track]
        
        if query.level != "all":
            categorized_results = [r for r in categorized_results if r.level == query.level]
        
        # Generate learning paths
        learning_paths = await path_generator.generate_learning_paths(query.query, categorized_results)
        
        processing_time = (datetime.utcnow() - start_time).total_seconds()
        
        return SearchResponse(
            query=query.query,
            results=categorized_results,
            learning_paths=learning_paths,
            total_results=len(categorized_results),
            processing_time=processing_time
        )
        
    except Exception as e:
        logger.error(f"Search error: {e}")
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

@app.get("/tracks")
async def get_learning_tracks():
    """Get available learning tracks"""
    return LEARNING_TRACKS

@app.get("/models")
async def get_available_models():
    """Get available Ollama models"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            response.raise_for_status()
            return response.json()
    except Exception as e:
        logger.error(f"Error fetching models: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch available models")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)