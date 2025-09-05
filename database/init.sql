-- Red Hat Learning Paths Database Schema
-- This script initializes the PostgreSQL database with required tables and extensions

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgvector";

-- Create database if not exists (this would be handled by the container)
-- CREATE DATABASE redhat_learning_paths;

-- Users table for future authentication
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    preferred_track VARCHAR(50) DEFAULT 'administrator', -- administrator, developer
    skill_level VARCHAR(50) DEFAULT 'beginner' -- beginner, intermediate, advanced
);

-- Search queries table for analytics and caching
CREATE TABLE IF NOT EXISTS search_queries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    query_text TEXT NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    track_filter VARCHAR(50),
    level_filter VARCHAR(50),
    total_results INTEGER DEFAULT 0,
    processing_time FLOAT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT
);

-- Search results cache table
CREATE TABLE IF NOT EXISTS search_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    search_query_id UUID REFERENCES search_queries(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    description TEXT,
    source VARCHAR(100) NOT NULL, -- google, youtube, udemy, redhat
    relevance_score FLOAT DEFAULT 0,
    track VARCHAR(50) NOT NULL, -- administrator, developer
    level VARCHAR(50) NOT NULL, -- beginner, intermediate, advanced
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Add index for faster searches
    CONSTRAINT unique_search_result UNIQUE(search_query_id, url)
);

-- Learning paths table
CREATE TABLE IF NOT EXISTS learning_paths (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    search_query_id UUID REFERENCES search_queries(id) ON DELETE CASCADE,
    track VARCHAR(50) NOT NULL,
    level VARCHAR(50) NOT NULL,
    estimated_duration VARCHAR(100),
    prerequisites JSONB DEFAULT '[]',
    steps JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User favorites/bookmarks
CREATE TABLE IF NOT EXISTS user_bookmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    search_result_id UUID REFERENCES search_results(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_user_bookmark UNIQUE(user_id, search_result_id)
);

-- User learning progress tracking
CREATE TABLE IF NOT EXISTS user_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    learning_path_id UUID REFERENCES learning_paths(id) ON DELETE CASCADE,
    current_step INTEGER DEFAULT 0,
    completed_steps JSONB DEFAULT '[]',
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_accessed TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completion_percentage FLOAT DEFAULT 0,
    
    CONSTRAINT unique_user_progress UNIQUE(user_id, learning_path_id)
);

-- Analytics table for popular searches and content
CREATE TABLE IF NOT EXISTS analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type VARCHAR(100) NOT NULL, -- search, click, bookmark, complete_step, etc.
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    search_query_id UUID REFERENCES search_queries(id) ON DELETE SET NULL,
    search_result_id UUID REFERENCES search_results(id) ON DELETE SET NULL,
    learning_path_id UUID REFERENCES learning_paths(id) ON DELETE SET NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT
);

-- Content embeddings for improved search (using pgvector)
CREATE TABLE IF NOT EXISTS content_embeddings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id VARCHAR(255) NOT NULL, -- URL or unique identifier
    content_type VARCHAR(50) NOT NULL, -- search_result, learning_step, etc.
    title TEXT,
    description TEXT,
    embedding vector(1536), -- OpenAI embedding dimension, adjust as needed
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_content_embedding UNIQUE(content_id, content_type)
);

-- Red Hat course catalog (predefined data)
CREATE TABLE IF NOT EXISTS redhat_courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_code VARCHAR(20) UNIQUE NOT NULL,
    course_name VARCHAR(255) NOT NULL,
    track VARCHAR(50) NOT NULL, -- administrator, developer
    level VARCHAR(50) NOT NULL, -- beginner, intermediate, advanced
    duration VARCHAR(100),
    description TEXT,
    prerequisites JSONB DEFAULT '[]',
    objectives JSONB DEFAULT '[]',
    official_url TEXT,
    certification_prep BOOLEAN DEFAULT false,
    exam_code VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_search_queries_created_at ON search_queries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_search_queries_query_text ON search_queries USING gin(to_tsvector('english', query_text));
CREATE INDEX IF NOT EXISTS idx_search_results_search_query ON search_results(search_query_id);
CREATE INDEX IF NOT EXISTS idx_search_results_track_level ON search_results(track, level);
CREATE INDEX IF NOT EXISTS idx_search_results_relevance ON search_results(relevance_score DESC);
CREATE INDEX IF NOT EXISTS idx_learning_paths_track_level ON learning_paths(track, level);
CREATE INDEX IF NOT EXISTS idx_user_bookmarks_user_id ON user_bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_type_created ON analytics_events(event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_embeddings_type ON content_embeddings(content_type);

-- Vector similarity search index (for pgvector)
CREATE INDEX IF NOT EXISTS idx_content_embeddings_vector ON content_embeddings USING ivfflat (embedding vector_cosine_ops);

-- Insert sample Red Hat courses data
INSERT INTO redhat_courses (course_code, course_name, track, level, duration, description, prerequisites, certification_prep, exam_code, official_url) VALUES
-- Administrator Track - Beginner
('DO080', 'Red Hat System Administration I', 'administrator', 'beginner', '5 days', 'Introduction to Red Hat Enterprise Linux system administration', '["Basic computer literacy", "No prior Linux experience required"]', false, null, 'https://www.redhat.com/en/services/training/do080-red-hat-system-administration-i'),
('RH124', 'Red Hat System Administration I', 'administrator', 'beginner', '5 days', 'Learn basic Linux administration skills', '["Basic computer literacy"]', true, 'EX200', 'https://www.redhat.com/en/services/training/rh124-red-hat-system-administration-i'),
('DO180', 'Red Hat OpenShift I: Containers & Kubernetes', 'administrator', 'beginner', '4 days', 'Introduction to container technology and Kubernetes orchestration', '["Basic Linux administration", "Command line experience"]', false, null, 'https://www.redhat.com/en/services/training/do180-red-hat-openshift-containers-kubernetes'),

-- Administrator Track - Intermediate
('RH134', 'Red Hat System Administration II', 'administrator', 'intermediate', '4 days', 'Advanced Linux system administration', '["RH124 or equivalent experience"]', true, 'EX200', 'https://www.redhat.com/en/services/training/rh134-red-hat-system-administration-ii'),
('DO280', 'Red Hat OpenShift Administration I', 'administrator', 'intermediate', '4 days', 'Install, configure, and manage OpenShift clusters', '["DO180 or equivalent container experience"]', true, 'EX280', 'https://www.redhat.com/en/services/training/do280-red-hat-openshift-administration-i'),
('RH254', 'Red Hat System Administration III', 'administrator', 'intermediate', '4 days', 'Advanced system administration and automation', '["RHCSA certification or equivalent"]', true, 'EX300', 'https://www.redhat.com/en/services/training/rh254-red-hat-system-administration-iii'),

-- Administrator Track - Advanced
('DO380', 'Red Hat OpenShift Administration II', 'administrator', 'advanced', '4 days', 'Advanced OpenShift cluster management and troubleshooting', '["DO280 and EX280 certification"]', true, 'EX380', 'https://www.redhat.com/en/services/training/do380-red-hat-openshift-administration-ii'),
('DO316', 'Managing Virtual Machines with Red Hat OpenShift Virtualization', 'administrator', 'advanced', '3 days', 'Manage virtual machines in OpenShift environment', '["DO280 or equivalent OpenShift experience"]', true, 'EX316', 'https://www.redhat.com/en/services/training/do316-managing-virtual-machines-red-hat-openshift-virtualization'),

-- Developer Track - Beginner
('DO188', 'Red Hat OpenShift Development I: Containerizing Applications', 'developer', 'beginner', '4 days', 'Learn to containerize and deploy applications on OpenShift', '["Basic programming knowledge", "Command line experience"]', true, 'EX188', 'https://www.redhat.com/en/services/training/do188-red-hat-openshift-development-containerizing-applications'),

-- Developer Track - Intermediate
('DO288', 'Red Hat OpenShift Development II: Creating Microservices with Red Hat OpenShift Application Runtimes', 'developer', 'intermediate', '4 days', 'Advanced application development with microservices', '["DO188 or equivalent development experience"]', true, 'EX288', 'https://www.redhat.com/en/services/training/do288-red-hat-openshift-development-ii-creating-microservices'),

-- Specialized Courses
('DO374', 'Red Hat Ansible Automation Platform - Ansible for Network Automation', 'administrator', 'intermediate', '4 days', 'Network automation using Ansible', '["Basic networking knowledge", "Linux command line"]', false, null, 'https://www.redhat.com/en/services/training/do374-red-hat-ansible-automation-platform-ansible-network-automation'),
('DO447', 'Advanced Automation: Ansible Best Practices', 'administrator', 'advanced', '4 days', 'Advanced Ansible automation techniques', '["DO374 or equivalent Ansible experience"]', true, 'EX447', 'https://www.redhat.com/en/services/training/do447-advanced-automation-ansible-best-practices')

ON CONFLICT (course_code) DO UPDATE SET
    course_name = EXCLUDED.course_name,
    track = EXCLUDED.track,
    level = EXCLUDED.level,
    duration = EXCLUDED.duration,
    description = EXCLUDED.description,
    prerequisites = EXCLUDED.prerequisites,
    certification_prep = EXCLUDED.certification_prep,
    exam_code = EXCLUDED.exam_code,
    official_url = EXCLUDED.official_url,
    updated_at = NOW();

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_learning_paths_updated_at BEFORE UPDATE ON learning_paths FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_content_embeddings_updated_at BEFORE UPDATE ON content_embeddings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_redhat_courses_updated_at BEFORE UPDATE ON redhat_courses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create a view for popular searches
CREATE OR REPLACE VIEW popular_searches AS
SELECT 
    query_text,
    COUNT(*) as search_count,
    AVG(total_results) as avg_results,
    AVG(processing_time) as avg_processing_time,
    MAX(created_at) as last_searched
FROM search_queries 
WHERE created_at >= NOW() - INTERVAL '30 days'
GROUP BY query_text
HAVING COUNT(*) > 1
ORDER BY search_count DESC, last_searched DESC
LIMIT 50;

-- Create a view for learning path analytics
CREATE OR REPLACE VIEW learning_path_analytics AS
SELECT 
    lp.track,
    lp.level,
    COUNT(DISTINCT lp.id) as total_paths,
    COUNT(DISTINCT up.user_id) as users_enrolled,
    AVG(up.completion_percentage) as avg_completion,
    COUNT(CASE WHEN up.completion_percentage = 100 THEN 1 END) as completed_count
FROM learning_paths lp
LEFT JOIN user_progress up ON lp.id = up.learning_path_id
GROUP BY lp.track, lp.level
ORDER BY lp.track, lp.level;

-- Grant permissions (adjust as needed for your security requirements)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;