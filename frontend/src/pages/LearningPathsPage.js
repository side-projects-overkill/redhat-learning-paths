import React from 'react';
import { Award, Clock, Users, TrendingUp } from 'lucide-react';

const LearningPathsPage = () => {
  const adminTrack = {
    name: "Administrator Track",
    description: "Master Red Hat system administration and infrastructure management",
    color: "bg-blue-500",
    courses: [
      {
        code: "DO080",
        name: "Red Hat System Administration I",
        level: "Beginner",
        duration: "5 days",
        description: "Introduction to Red Hat Enterprise Linux system administration"
      },
      {
        code: "DO180",
        name: "Red Hat OpenShift I: Containers & Kubernetes",
        level: "Beginner",
        duration: "4 days",
        description: "Learn container technology and Kubernetes orchestration"
      },
      {
        code: "DO280",
        name: "Red Hat OpenShift Administration I",
        level: "Intermediate",
        duration: "4 days",
        description: "Install, configure, and manage OpenShift clusters"
      },
      {
        code: "EX280",
        name: "Red Hat Certified Specialist in OpenShift Administration",
        level: "Intermediate",
        duration: "4 hours",
        description: "Performance-based exam for OpenShift administration"
      },
      {
        code: "DO380",
        name: "Red Hat OpenShift Administration II",
        level: "Advanced",
        duration: "4 days",
        description: "Advanced OpenShift cluster management and troubleshooting"
      },
      {
        code: "EX380",
        name: "Red Hat Certified Specialist in OpenShift Administration",
        level: "Advanced",
        duration: "4 hours",
        description: "Advanced performance-based exam for OpenShift"
      }
    ]
  };

  const devTrack = {
    name: "Developer Track",
    description: "Build and deploy cloud-native applications on Red Hat platforms",
    color: "bg-green-500",
    courses: [
      {
        code: "DO188",
        name: "Red Hat OpenShift Development I: Containerizing Applications",
        level: "Beginner",
        duration: "4 days",
        description: "Learn to containerize and deploy applications on OpenShift"
      },
      {
        code: "EX188",
        name: "Red Hat Certified Specialist in Containers and Kubernetes",
        level: "Beginner",
        duration: "4 hours",
        description: "Certification exam for container and Kubernetes skills"
      },
      {
        code: "DO288",
        name: "Red Hat OpenShift Development II: Creating Microservices",
        level: "Intermediate",
        duration: "4 days",
        description: "Advanced application development with microservices"
      },
      {
        code: "EX288",
        name: "Red Hat Certified Specialist in OpenShift Application Development",
        level: "Intermediate",
        duration: "4 hours",
        description: "Performance-based exam for OpenShift development"
      }
    ]
  };

  const specializations = [
    {
      name: "AI/ML on OpenShift",
      description: "Machine learning and AI workloads on Red Hat OpenShift AI",
      icon: "🤖",
      technologies: ["OpenShift AI", "MLOps", "TensorFlow", "PyTorch"]
    },
    {
      name: "Service Mesh",
      description: "Implement and manage Red Hat OpenShift Service Mesh",
      icon: "🕸️",
      technologies: ["Istio", "Envoy", "Jaeger", "Kiali"]
    },
    {
      name: "DevOps Pipelines",
      description: "CI/CD pipelines with Red Hat OpenShift Pipelines",
      icon: "🔄",
      technologies: ["Tekton", "GitOps", "ArgoCD", "Jenkins"]
    },
    {
      name: "Event-Driven Architecture",
      description: "Build event-driven applications with Red Hat AMQ",
      icon: "⚡",
      technologies: ["AMQ Streams", "Kafka", "Camel K", "Knative"]
    }
  ];

  const getLevelBadgeClass = (level) => {
    const classes = {
      "Beginner": "bg-green-100 text-green-800",
      "Intermediate": "bg-yellow-100 text-yellow-800",
      "Advanced": "bg-red-100 text-red-800"
    };
    return classes[level] || "bg-gray-100 text-gray-800";
  };

  const TrackCard = ({ track }) => (
    <div className="card card-hover">
      <div className="flex items-center mb-4">
        <div className={`w-4 h-4 ${track.color} rounded-full mr-3`}></div>
        <h2 className="text-2xl font-bold text-gray-900">{track.name}</h2>
      </div>
      <p className="text-gray-600 mb-6">{track.description}</p>
      
      <div className="space-y-4">
        {track.courses.map((course, index) => (
          <div key={course.code} className="border border-gray-200 rounded-lg p-4 hover:border-redhat-300 transition-colors">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-gray-900">{course.code}</h3>
                <h4 className="text-lg font-medium text-gray-800 mb-2">{course.name}</h4>
              </div>
              <span className={`badge ${getLevelBadgeClass(course.level)}`}>
                {course.level}
              </span>
            </div>
            <p className="text-gray-600 text-sm mb-3">{course.description}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Clock className="h-4 w-4" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Award className="h-4 w-4" />
                  <span>Step {index + 1}</span>
                </div>
              </div>
              <button className="btn-outline text-sm py-1 px-3">
                Learn More
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-redhat-600 to-redhat-700 text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-4 font-redhat">Red Hat Learning Tracks</h1>
          <p className="text-xl max-w-3xl">
            Structured learning paths designed to take you from beginner to expert in Red Hat technologies
          </p>
        </div>
      </div>

      {/* Learning Tracks Overview */}
      <div className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <TrackCard track={adminTrack} />
            <TrackCard track={devTrack} />
          </div>
        </div>
      </div>

      {/* Specializations */}
      <div className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Developer Specializations
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              After completing the core developer track, choose a specialization to deepen your expertise
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {specializations.map((spec, index) => (
              <div key={index} className="card card-hover">
                <div className="flex items-center mb-4">
                  <span className="text-3xl mr-3">{spec.icon}</span>
                  <h3 className="text-xl font-semibold text-gray-900">{spec.name}</h3>
                </div>
                <p className="text-gray-600 mb-4">{spec.description}</p>
                <div className="flex flex-wrap gap-2">
                  {spec.technologies.map((tech, techIndex) => (
                    <span key={techIndex} className="badge bg-gray-100 text-gray-800">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-2">
              <div className="w-12 h-12 bg-redhat-100 rounded-lg flex items-center justify-center mx-auto">
                <Award className="h-6 w-6 text-redhat-600" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900">15+</h3>
              <p className="text-gray-600">Certification Paths</p>
            </div>
            
            <div className="space-y-2">
              <div className="w-12 h-12 bg-openshift-100 rounded-lg flex items-center justify-center mx-auto">
                <Clock className="h-6 w-6 text-openshift-600" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900">200+</h3>
              <p className="text-gray-600">Hours of Content</p>
            </div>
            
            <div className="space-y-2">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900">50K+</h3>
              <p className="text-gray-600">Learners Worldwide</p>
            </div>
            
            <div className="space-y-2">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900">95%</h3>
              <p className="text-gray-600">Success Rate</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-12 bg-gradient-to-r from-redhat-600 to-redhat-700 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Your Journey?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Begin your Red Hat learning journey today and advance your career in cloud and container technologies
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-redhat-600 hover:bg-gray-100 font-medium py-3 px-8 rounded-lg transition-colors duration-200">
              Start Administrator Track
            </button>
            <button className="border-2 border-white text-white hover:bg-white hover:text-redhat-600 font-medium py-3 px-8 rounded-lg transition-colors duration-200">
              Start Developer Track
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningPathsPage;