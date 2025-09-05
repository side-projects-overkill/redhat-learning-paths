import httpx
import asyncio
import json
import re
from typing import List, Dict, Any, Optional
from urllib.parse import quote_plus, urljoin
from bs4 import BeautifulSoup
import logging

logger = logging.getLogger(__name__)

class SearchEngineBase:
    """Base class for search engines"""
    
    def __init__(self, name: str):
        self.name = name
        self.session = None
    
    async def search(self, query: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Search for query and return structured results"""
        raise NotImplementedError
    
    async def __aenter__(self):
        self.session = httpx.AsyncClient(timeout=30.0)
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.aclose()

class GoogleSearchEngine(SearchEngineBase):
    """Google search implementation using scraping (replace with Custom Search API in production)"""
    
    def __init__(self):
        super().__init__("google")
        self.base_url = "https://www.google.com/search"
    
    async def search(self, query: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Search Google and parse results"""
        try:
            # Add Red Hat focus to search
            enhanced_query = f"{query} site:redhat.com OR site:access.redhat.com OR openshift OR RHEL"
            
            params = {
                "q": enhanced_query,
                "num": min(limit, 20),
                "hl": "en"
            }
            
            headers = {
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            }
            
            response = await self.session.get(self.base_url, params=params, headers=headers)
            response.raise_for_status()
            
            return self._parse_google_results(response.text, query)
            
        except Exception as e:
            logger.error(f"Google search error: {e}")
            return self._get_fallback_results(query)
    
    def _parse_google_results(self, html: str, query: str) -> List[Dict[str, Any]]:
        """Parse Google search results HTML"""
        results = []
        soup = BeautifulSoup(html, 'html.parser')
        
        # Find search result containers
        search_results = soup.find_all('div', class_='g')
        
        for result in search_results[:10]:
            try:
                # Extract title
                title_elem = result.find('h3')
                title = title_elem.get_text(strip=True) if title_elem else ""
                
                # Extract URL
                link_elem = result.find('a')
                url = link_elem.get('href', '') if link_elem else ""
                
                # Extract description
                desc_elem = result.find('span', attrs={'data-ved': True})
                if not desc_elem:
                    desc_elem = result.find('div', class_='VwiC3b')
                description = desc_elem.get_text(strip=True) if desc_elem else ""
                
                if title and url:
                    results.append({
                        "title": title,
                        "url": url,
                        "description": description,
                        "source": "google"
                    })
            except Exception as e:
                logger.warning(f"Error parsing Google result: {e}")
                continue
        
        return results
    
    def _get_fallback_results(self, query: str) -> List[Dict[str, Any]]:
        """Return fallback results when Google search fails"""
        return [
            {
                "title": f"Red Hat Documentation - {query}",
                "url": f"https://docs.redhat.com/search?q={quote_plus(query)}",
                "description": f"Official Red Hat documentation for {query}",
                "source": "google"
            },
            {
                "title": f"Red Hat Customer Portal - {query}",
                "url": f"https://access.redhat.com/search/#/q={quote_plus(query)}",
                "description": f"Red Hat support articles and solutions for {query}",
                "source": "google"
            }
        ]

class YouTubeSearchEngine(SearchEngineBase):
    """YouTube search implementation"""
    
    def __init__(self):
        super().__init__("youtube")
        self.base_url = "https://www.youtube.com/results"
    
    async def search(self, query: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Search YouTube for educational content"""
        try:
            # Focus on Red Hat and educational content
            enhanced_query = f"{query} Red Hat tutorial OR OpenShift OR RHEL course"
            
            params = {
                "search_query": enhanced_query,
                "sp": "EgIQAg%3D%3D"  # Filter for videos longer than 4 minutes
            }
            
            headers = {
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
            }
            
            response = await self.session.get(self.base_url, params=params, headers=headers)
            response.raise_for_status()
            
            return self._parse_youtube_results(response.text, query)
            
        except Exception as e:
            logger.error(f"YouTube search error: {e}")
            return self._get_fallback_results(query)
    
    def _parse_youtube_results(self, html: str, query: str) -> List[Dict[str, Any]]:
        """Parse YouTube search results"""
        results = []
        
        # Extract video data from JavaScript
        pattern = r'var ytInitialData = ({.*?});'
        match = re.search(pattern, html)
        
        if match:
            try:
                data = json.loads(match.group(1))
                contents = data.get('contents', {}).get('twoColumnSearchResultsRenderer', {}).get('primaryContents', {}).get('sectionListRenderer', {}).get('contents', [])
                
                for section in contents:
                    items = section.get('itemSectionRenderer', {}).get('contents', [])
                    for item in items:
                        video = item.get('videoRenderer', {})
                        if video:
                            title = video.get('title', {}).get('runs', [{}])[0].get('text', '')
                            video_id = video.get('videoId', '')
                            description = self._extract_video_description(video)
                            
                            if title and video_id:
                                results.append({
                                    "title": title,
                                    "url": f"https://www.youtube.com/watch?v={video_id}",
                                    "description": description,
                                    "source": "youtube"
                                })
                                
                                if len(results) >= 5:
                                    break
            except Exception as e:
                logger.warning(f"Error parsing YouTube JSON: {e}")
        
        return results[:5]
    
    def _extract_video_description(self, video_data: Dict) -> str:
        """Extract video description from YouTube data"""
        try:
            desc_snippets = video_data.get('detailedMetadataSnippets', [])
            if desc_snippets:
                snippets = desc_snippets[0].get('snippetText', {}).get('runs', [])
                return ''.join([run.get('text', '') for run in snippets])
            
            # Fallback to title if no description
            return video_data.get('title', {}).get('runs', [{}])[0].get('text', '')[:100]
        except:
            return ""
    
    def _get_fallback_results(self, query: str) -> List[Dict[str, Any]]:
        """Return fallback YouTube results"""
        return [
            {
                "title": f"Red Hat {query} Tutorial Series",
                "url": f"https://www.youtube.com/results?search_query=Red+Hat+{quote_plus(query)}+tutorial",
                "description": f"Video tutorials covering {query} concepts and implementation",
                "source": "youtube"
            },
            {
                "title": f"OpenShift {query} Workshop",
                "url": f"https://www.youtube.com/results?search_query=OpenShift+{quote_plus(query)}+workshop",
                "description": f"Hands-on workshop videos for {query} with OpenShift",
                "source": "youtube"
            }
        ]

class UdemySearchEngine(SearchEngineBase):
    """Udemy search implementation"""
    
    def __init__(self):
        super().__init__("udemy")
        self.base_url = "https://www.udemy.com/api-2.0/search-suggestions"
    
    async def search(self, query: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Search Udemy for courses"""
        try:
            # Enhanced query for Red Hat content
            enhanced_query = f"{query} Red Hat OpenShift Kubernetes Docker containers"
            
            params = {
                "q": enhanced_query,
                "src": "ukw",
                "lang": "en"
            }
            
            response = await self.session.get(self.base_url, params=params)
            response.raise_for_status()
            
            return self._parse_udemy_results(response.json(), query)
            
        except Exception as e:
            logger.error(f"Udemy search error: {e}")
            return self._get_fallback_results(query)
    
    def _parse_udemy_results(self, data: Dict, query: str) -> List[Dict[str, Any]]:
        """Parse Udemy API results"""
        results = []
        
        try:
            courses = data.get('courses', [])
            for course in courses[:5]:
                title = course.get('title', '')
                url = f"https://www.udemy.com{course.get('url', '')}"
                headline = course.get('headline', '')
                
                if title:
                    results.append({
                        "title": title,
                        "url": url,
                        "description": headline or f"Udemy course covering {query}",
                        "source": "udemy"
                    })
        except Exception as e:
            logger.warning(f"Error parsing Udemy results: {e}")
        
        return results
    
    def _get_fallback_results(self, query: str) -> List[Dict[str, Any]]:
        """Return fallback Udemy results"""
        return [
            {
                "title": f"Complete {query} Course",
                "url": f"https://www.udemy.com/courses/search/?q={quote_plus(query)}+red+hat",
                "description": f"Comprehensive course covering {query} with hands-on exercises",
                "source": "udemy"
            },
            {
                "title": f"Advanced {query} Masterclass",
                "url": f"https://www.udemy.com/courses/search/?q=advanced+{quote_plus(query)}",
                "description": f"Advanced techniques and best practices for {query}",
                "source": "udemy"
            }
        ]

class RedHatLearningEngine(SearchEngineBase):
    """Red Hat Learning Platform search"""
    
    def __init__(self):
        super().__init__("redhat")
        self.base_urls = [
            "https://www.redhat.com",
            "https://docs.redhat.com",
            "https://access.redhat.com"
        ]
    
    async def search(self, query: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Search Red Hat learning resources"""
        try:
            results = []
            
            # Search Red Hat documentation
            docs_results = await self._search_redhat_docs(query)
            results.extend(docs_results)
            
            # Search Red Hat training
            training_results = await self._search_redhat_training(query)
            results.extend(training_results)
            
            # Search Red Hat access portal
            access_results = await self._search_redhat_access(query)
            results.extend(access_results)
            
            return results[:limit]
            
        except Exception as e:
            logger.error(f"Red Hat search error: {e}")
            return self._get_default_redhat_results(query)
    
    async def _search_redhat_docs(self, query: str) -> List[Dict[str, Any]]:
        """Search Red Hat documentation"""
        return [
            {
                "title": f"Red Hat {query} Documentation",
                "url": f"https://docs.redhat.com/search?q={quote_plus(query)}",
                "description": f"Official documentation for {query}",
                "source": "redhat"
            }
        ]
    
    async def _search_redhat_training(self, query: str) -> List[Dict[str, Any]]:
        """Search Red Hat training courses"""
        # Map common queries to Red Hat course codes
        course_mapping = {
            "openshift": ["DO180", "DO280", "DO380", "DO188", "DO288"],
            "rhel": ["RH124", "RH134", "RH254"],
            "ansible": ["DO374", "DO407", "DO447"],
            "satellite": ["RH403", "RH418"],
            "container": ["DO180", "DO188"],
            "kubernetes": ["DO180", "DO280"]
        }
        
        results = []
        for keyword, courses in course_mapping.items():
            if keyword in query.lower():
                for course in courses:
                    results.append({
                        "title": f"Red Hat Training: {course}",
                        "url": f"https://www.redhat.com/en/services/training/courses/{course.lower()}",
                        "description": f"Official Red Hat training course {course}",
                        "source": "redhat"
                    })
        
        return results[:3]
    
    async def _search_redhat_access(self, query: str) -> List[Dict[str, Any]]:
        """Search Red Hat Customer Portal"""
        return [
            {
                "title": f"Red Hat Solutions - {query}",
                "url": f"https://access.redhat.com/search/#/q={quote_plus(query)}",
                "description": f"Support articles and solutions for {query}",
                "source": "redhat"
            }
        ]
    
    def _get_default_redhat_results(self, query: str) -> List[Dict[str, Any]]:
        """Default Red Hat results when search fails"""
        return [
            {
                "title": f"Red Hat Product Documentation - {query}",
                "url": "https://docs.redhat.com",
                "description": f"Comprehensive documentation for Red Hat products including {query}",
                "source": "redhat"
            },
            {
                "title": f"Red Hat Training and Certification - {query}",
                "url": "https://www.redhat.com/en/services/training",
                "description": f"Professional training courses and certifications for {query}",
                "source": "redhat"
            },
            {
                "title": f"Red Hat Customer Portal - {query}",
                "url": "https://access.redhat.com",
                "description": f"Support resources and knowledge base for {query}",
                "source": "redhat"
            }
        ]

class SearchEngineManager:
    """Manages multiple search engines and aggregates results"""
    
    def __init__(self):
        self.engines = {
            "google": GoogleSearchEngine(),
            "youtube": YouTubeSearchEngine(),
            "udemy": UdemySearchEngine(),
            "redhat": RedHatLearningEngine()
        }
    
    async def search_all(self, query: str, limit_per_engine: int = 5) -> List[Dict[str, Any]]:
        """Search across all engines and return aggregated results"""
        all_results = []
        
        # Use async context managers for each engine
        async def search_engine(name, engine):
            try:
                async with engine:
                    results = await engine.search(query, limit_per_engine)
                    logger.info(f"{name} returned {len(results)} results")
                    return results
            except Exception as e:
                logger.error(f"Error in {name} search: {e}")
                return []
        
        # Execute searches concurrently
        tasks = [search_engine(name, engine) for name, engine in self.engines.items()]
        results_list = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Aggregate results
        for results in results_list:
            if isinstance(results, list):
                all_results.extend(results)
        
        # Remove duplicates and prioritize Red Hat content
        seen_urls = set()
        unique_results = []
        
        # First pass: Red Hat content
        for result in all_results:
            url = result.get('url', '')
            if url not in seen_urls and any(domain in url for domain in ['redhat.com', 'access.redhat.com', 'docs.redhat.com']):
                unique_results.append(result)
                seen_urls.add(url)
        
        # Second pass: Other content
        for result in all_results:
            url = result.get('url', '')
            if url not in seen_urls:
                unique_results.append(result)
                seen_urls.add(url)
                
                if len(unique_results) >= 20:  # Limit total results
                    break
        
        return unique_results