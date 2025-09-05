from sqlalchemy import create_engine, Column, String, Integer, Float, Boolean, DateTime, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.dialects.postgresql import UUID, INET
from sqlalchemy.sql import func
import uuid
import os
from typing import Optional
import logging

logger = logging.getLogger(__name__)

# Database configuration
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "postgresql://postgres:password@localhost:5432/redhat_learning_paths"
)

# Create engine
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=300,
    echo=False  # Set to True for SQL query logging
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()

# Database Models
class User(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    is_active = Column(Boolean, default=True)
    preferred_track = Column(String(50), default="administrator")
    skill_level = Column(String(50), default="beginner")

class SearchQuery(Base):
    __tablename__ = "search_queries"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    query_text = Column(Text, nullable=False)
    user_id = Column(UUID(as_uuid=True), nullable=True)  # Foreign key to users
    track_filter = Column(String(50))
    level_filter = Column(String(50))
    total_results = Column(Integer, default=0)
    processing_time = Column(Float, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    ip_address = Column(INET)
    user_agent = Column(Text)

class SearchResult(Base):
    __tablename__ = "search_results"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    search_query_id = Column(UUID(as_uuid=True), nullable=False)  # Foreign key to search_queries
    title = Column(Text, nullable=False)
    url = Column(Text, nullable=False)
    description = Column(Text)
    source = Column(String(100), nullable=False)
    relevance_score = Column(Float, default=0)
    track = Column(String(50), nullable=False)
    level = Column(String(50), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class LearningPath(Base):
    __tablename__ = "learning_paths"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    search_query_id = Column(UUID(as_uuid=True), nullable=False)  # Foreign key to search_queries
    track = Column(String(50), nullable=False)
    level = Column(String(50), nullable=False)
    estimated_duration = Column(String(100))
    prerequisites = Column(JSON, default=list)
    steps = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

class UserBookmark(Base):
    __tablename__ = "user_bookmarks"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), nullable=False)  # Foreign key to users
    search_result_id = Column(UUID(as_uuid=True), nullable=False)  # Foreign key to search_results
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class UserProgress(Base):
    __tablename__ = "user_progress"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), nullable=False)  # Foreign key to users
    learning_path_id = Column(UUID(as_uuid=True), nullable=False)  # Foreign key to learning_paths
    current_step = Column(Integer, default=0)
    completed_steps = Column(JSON, default=list)
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    last_accessed = Column(DateTime(timezone=True), server_default=func.now())
    completion_percentage = Column(Float, default=0)

class AnalyticsEvent(Base):
    __tablename__ = "analytics_events"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    event_type = Column(String(100), nullable=False)
    user_id = Column(UUID(as_uuid=True), nullable=True)  # Foreign key to users
    search_query_id = Column(UUID(as_uuid=True), nullable=True)  # Foreign key to search_queries
    search_result_id = Column(UUID(as_uuid=True), nullable=True)  # Foreign key to search_results
    learning_path_id = Column(UUID(as_uuid=True), nullable=True)  # Foreign key to learning_paths
    metadata = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    ip_address = Column(INET)
    user_agent = Column(Text)

class RedHatCourse(Base):
    __tablename__ = "redhat_courses"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    course_code = Column(String(20), unique=True, nullable=False)
    course_name = Column(String(255), nullable=False)
    track = Column(String(50), nullable=False)
    level = Column(String(50), nullable=False)
    duration = Column(String(100))
    description = Column(Text)
    prerequisites = Column(JSON, default=list)
    objectives = Column(JSON, default=list)
    official_url = Column(Text)
    certification_prep = Column(Boolean, default=False)
    exam_code = Column(String(20))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    is_active = Column(Boolean, default=True)

# Database dependency
def get_db() -> Session:
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Database utility functions
class DatabaseManager:
    """Database manager for common operations"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def create_search_query(self, query_text: str, track_filter: Optional[str] = None, 
                          level_filter: Optional[str] = None, user_id: Optional[str] = None,
                          ip_address: Optional[str] = None, user_agent: Optional[str] = None) -> SearchQuery:
        """Create a new search query record"""
        search_query = SearchQuery(
            query_text=query_text,
            track_filter=track_filter,
            level_filter=level_filter,
            user_id=user_id,
            ip_address=ip_address,
            user_agent=user_agent
        )
        self.db.add(search_query)
        self.db.commit()
        self.db.refresh(search_query)
        return search_query
    
    def create_search_results(self, search_query_id: str, results: list) -> list[SearchResult]:
        """Create search result records"""
        search_results = []
        for result in results:
            search_result = SearchResult(
                search_query_id=search_query_id,
                title=result.get('title', ''),
                url=result.get('url', ''),
                description=result.get('description', ''),
                source=result.get('source', ''),
                relevance_score=result.get('relevance_score', 0),
                track=result.get('track', 'administrator'),
                level=result.get('level', 'beginner')
            )
            search_results.append(search_result)
            self.db.add(search_result)
        
        self.db.commit()
        for result in search_results:
            self.db.refresh(result)
        return search_results
    
    def create_learning_paths(self, search_query_id: str, paths: list) -> list[LearningPath]:
        """Create learning path records"""
        learning_paths = []
        for path in paths:
            learning_path = LearningPath(
                search_query_id=search_query_id,
                track=path.get('track', 'administrator'),
                level=path.get('level', 'beginner'),
                estimated_duration=path.get('estimated_duration', ''),
                prerequisites=path.get('prerequisites', []),
                steps=path.get('steps', [])
            )
            learning_paths.append(learning_path)
            self.db.add(learning_path)
        
        self.db.commit()
        for path in learning_paths:
            self.db.refresh(path)
        return learning_paths
    
    def update_search_query_results(self, search_query_id: str, total_results: int, processing_time: float):
        """Update search query with results count and processing time"""
        search_query = self.db.query(SearchQuery).filter(SearchQuery.id == search_query_id).first()
        if search_query:
            search_query.total_results = total_results
            search_query.processing_time = processing_time
            self.db.commit()
    
    def get_popular_searches(self, limit: int = 10) -> list:
        """Get popular search queries"""
        from sqlalchemy import text
        
        query = text("""
            SELECT query_text, COUNT(*) as search_count
            FROM search_queries 
            WHERE created_at >= NOW() - INTERVAL '30 days'
            GROUP BY query_text
            ORDER BY search_count DESC
            LIMIT :limit
        """)
        
        result = self.db.execute(query, {"limit": limit})
        return [{"query": row.query_text, "count": row.search_count} for row in result]
    
    def get_redhat_courses(self, track: Optional[str] = None, level: Optional[str] = None) -> list[RedHatCourse]:
        """Get Red Hat courses with optional filtering"""
        query = self.db.query(RedHatCourse).filter(RedHatCourse.is_active == True)
        
        if track:
            query = query.filter(RedHatCourse.track == track)
        if level:
            query = query.filter(RedHatCourse.level == level)
        
        return query.order_by(RedHatCourse.course_code).all()
    
    def log_analytics_event(self, event_type: str, user_id: Optional[str] = None,
                          search_query_id: Optional[str] = None, search_result_id: Optional[str] = None,
                          learning_path_id: Optional[str] = None, metadata: Optional[dict] = None,
                          ip_address: Optional[str] = None, user_agent: Optional[str] = None):
        """Log an analytics event"""
        event = AnalyticsEvent(
            event_type=event_type,
            user_id=user_id,
            search_query_id=search_query_id,
            search_result_id=search_result_id,
            learning_path_id=learning_path_id,
            metadata=metadata or {},
            ip_address=ip_address,
            user_agent=user_agent
        )
        self.db.add(event)
        self.db.commit()

# Initialize database
def init_database():
    """Initialize database tables"""
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables created successfully")
    except Exception as e:
        logger.error(f"Error creating database tables: {e}")
        raise

# Database health check
def check_database_health() -> dict:
    """Check database connectivity and health"""
    try:
        db = SessionLocal()
        # Try a simple query
        result = db.execute("SELECT 1").scalar()
        db.close()
        
        if result == 1:
            return {"status": "healthy", "message": "Database is accessible"}
        else:
            return {"status": "unhealthy", "message": "Unexpected database response"}
    except Exception as e:
        logger.error(f"Database health check failed: {e}")
        return {"status": "unhealthy", "message": str(e)}

if __name__ == "__main__":
    # Initialize database when run directly
    init_database()
    print("Database initialized successfully!")