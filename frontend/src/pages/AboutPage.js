import React from 'react';
import { Github, Cpu, Container, Zap, Shield, Heart } from 'lucide-react';

const AboutPage = () => {
  const technologies = [
    {
      name: "React 18",
      description: "Modern frontend framework with hooks and concurrent features",
      icon: "⚛️"
    },
    {
      name: "FastAPI",
      description: "High-performance Python backend with automatic API documentation",
      icon: "🐍"
    },
    {
      name: "Ollama",
      description: "Local LLM integration for AI-powered learning path generation",
      icon: "🤖"
    },
    {
      name: "PostgreSQL",
      description: "Robust database with pgvector for embedding storage",
      icon: "🐘"
    },
    {
      name: "Podman",
      description: "Daemonless container engine for secure containerization",
      icon: "📦"
    },
    {
      name: "TailwindCSS",
      description: "Utility-first CSS framework for rapid UI development",
      icon: "🎨"
    }
  ];

  const features = [
    {
      icon: <Cpu className="h-8 w-8" />,
      title: "AI-Powered Recommendations",
      description: "Uses Ollama local LLM to analyze search results and generate personalized learning paths tailored to your skill level and goals."
    },
    {
      icon: <Container className="h-8 w-8" />,
      title: "Containerized with Podman",
      description: "Fully containerized application using Podman for secure, daemonless container orchestration. Run everything with a single command."
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: "Fast & Efficient Search",
      description: "Searches across Google, YouTube, Udemy, and Red Hat official sources with smart filtering and prioritization of Red Hat content."
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Structured Learning Tracks",
      description: "Clear progression paths for both Administrator and Developer tracks, from beginner to advanced levels with certification preparation."
    }
  ];

  const contributors = [
    {
      name: "Claude Code",
      role: "AI Assistant",
      description: "Generated the complete application architecture and implementation",
      avatar: "🤖"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-redhat-600 to-redhat-700 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 font-redhat">
            About Red Hat Learning Paths
          </h1>
          <p className="text-xl md:text-2xl max-w-4xl mx-auto leading-relaxed">
            An AI-powered learning platform that discovers and organizes Red Hat educational content 
            into personalized learning journeys for system administrators and developers.
          </p>
        </div>
      </div>

      {/* Mission */}
      <div className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Our Mission</h2>
            <p className="text-lg text-gray-600 leading-relaxed mb-8">
              We believe that learning Red Hat technologies should be accessible, structured, and personalized. 
              Our platform leverages AI to cut through the noise and create clear, actionable learning paths 
              that help you achieve your goals faster.
            </p>
            <div className="flex items-center justify-center space-x-2 text-redhat-600">
              <Heart className="h-6 w-6 fill-current" />
              <span className="text-lg font-medium">Made with love for the Red Hat community</span>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Key Features</h2>
            <p className="text-xl text-gray-600">
              Powered by modern technologies and AI intelligence
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card card-hover">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-redhat-100 rounded-lg flex items-center justify-center text-redhat-600">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Technology Stack */}
      <div className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Technology Stack</h2>
            <p className="text-xl text-gray-600">
              Built with modern, open-source technologies
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {technologies.map((tech, index) => (
              <div key={index} className="card card-hover text-center">
                <div className="text-4xl mb-4">{tech.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {tech.name}
                </h3>
                <p className="text-gray-600 text-sm">
                  {tech.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Architecture */}
      <div className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">System Architecture</h2>
            <p className="text-xl text-gray-600">
              Microservices architecture designed for scalability and maintainability
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🌐</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Frontend</h3>
                  <p className="text-gray-600 text-sm">
                    React 18 with TailwindCSS for responsive, modern UI
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">⚡</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Backend</h3>
                  <p className="text-gray-600 text-sm">
                    FastAPI with async/await for high-performance API
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🗄️</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Database</h3>
                  <p className="text-gray-600 text-sm">
                    PostgreSQL with pgvector for embedding storage
                  </p>
                </div>
              </div>

              <div className="mt-8 text-center">
                <div className="w-16 h-16 bg-redhat-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🤖</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Engine</h3>
                <p className="text-gray-600 text-sm">
                  Ollama for local LLM inference and learning path generation
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contributors */}
      <div className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Contributors</h2>
            <p className="text-xl text-gray-600">
              The team behind this project
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            {contributors.map((contributor, index) => (
              <div key={index} className="card card-hover text-center">
                <div className="text-6xl mb-4">{contributor.avatar}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {contributor.name}
                </h3>
                <p className="text-redhat-600 font-medium mb-3">
                  {contributor.role}
                </p>
                <p className="text-gray-600">
                  {contributor.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Open Source */}
      <div className="py-16 bg-gradient-to-r from-redhat-600 to-redhat-700 text-white">
        <div className="container mx-auto px-4 text-center">
          <Github className="h-16 w-16 mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4">Open Source & Community</h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            This project is open source and welcomes contributions from the community. 
            Help us improve Red Hat learning for everyone.
          </p>
          <div className="space-y-4">
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <span className="bg-white/20 rounded-full px-4 py-2">MIT License</span>
              <span className="bg-white/20 rounded-full px-4 py-2">Community Driven</span>
              <span className="bg-white/20 rounded-full px-4 py-2">Podman Powered</span>
              <span className="bg-white/20 rounded-full px-4 py-2">Red Hat Focused</span>
            </div>
            <button className="bg-white text-redhat-600 hover:bg-gray-100 font-medium py-3 px-8 rounded-lg transition-colors duration-200 inline-flex items-center space-x-2">
              <Github className="h-5 w-5" />
              <span>View on GitHub</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;