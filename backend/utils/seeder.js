const mongoose = require('mongoose');
const RoadmapBank = require('../models/RoadmapBank');

const roadmaps = [
    {
        topic: 'Frontend Developer',
        title: 'Frontend Developer Roadmap',
        nodes: [
            {
                id: '1',
                label: 'Internet Fundamentals',
                description: 'Understand how browsers work, DNS, and HTTP/HTTPS.',
                resources: [{ name: 'Learn Internet Basics', url: 'https://www.youtube.com/results?search_query=how+the+internet+works' }]
            },
            {
                id: '2',
                label: 'HTML Basics',
                description: 'Learn the structure of the web with Semantic HTML.',
                resources: [{ name: 'HTML Tutorial', url: 'https://youtu.be/HcOc7P5BMi4' }]
            },
            {
                id: '3',
                label: 'CSS Styling',
                description: 'Learn CSS Layouts, Flexbox, and Grid.',
                resources: [{ name: 'CSS Full Course', url: 'https://youtu.be/ESnrn1kAD4E' }]
            },
            {
                id: '4',
                label: 'JavaScript Essentials',
                description: 'Master the language of the web: variables, loops, and DOM.',
                resources: [{ name: 'JavaScript in One Video', url: 'https://youtu.be/VlPiVmYuoqw' }]
            },
            {
                id: '5',
                label: 'React.js Fundamentals',
                description: 'Build modern UIs using components and props.',
                resources: [{ name: 'React for Beginners', url: 'https://youtu.be/bMknfKXIFA8' }]
            },
            {
                id: '6',
                label: 'State Management (Hooks)',
                description: 'Master useState, useEffect, and Context API.',
                resources: [{ name: 'React Hooks Explained', url: 'https://www.youtube.com/results?search_query=react+hooks+tutorial' }]
            },
            {
                id: '7',
                label: 'Tailwind CSS',
                description: 'Build fast, responsive designs with utility-first CSS.',
                resources: [{ name: 'Tailwind CSS Tutorial', url: 'https://www.youtube.com/results?search_query=tailwind+css+full+course' }]
            },
            {
                id: '8',
                label: 'Git & Deployment',
                description: 'Learn version control and deploying to Vercel/Netlify.',
                resources: [{ name: 'Git & GitHub Tutorial', url: 'https://www.youtube.com/results?search_query=git+and+github+tutorial' }]
            }
        ]
    },
    {
        topic: 'Backend Developer',
        title: 'Backend Developer Roadmap',
        nodes: [
            {
                id: '1',
                label: 'Server-Side Fundamentals',
                description: 'Learn how servers work and basic terminal commands.',
                resources: [{ name: 'Backend Development Basics', url: 'https://www.youtube.com/results?search_query=backend+development+fundamentals' }]
            },
            {
                id: '2',
                label: 'Node.js & Express',
                description: 'Build powerful APIs using Node.js and Express framework.',
                resources: [{ name: 'Node.js Full Course', url: 'https://youtu.be/7fjOw8ApZ1w' }]
            },
            {
                id: '3',
                label: 'SQL & Relational Databases',
                description: 'Master SQL and PostgreSQL for structured data.',
                resources: [{ name: 'SQL Tutorial', url: 'https://youtu.be/HXV3zeQKqGY' }]
            },
            {
                id: '4',
                label: 'MongoDB & NoSQL',
                description: 'Learn flexible data storage with MongoDB.',
                resources: [{ name: 'MongoDB Full Course', url: 'https://youtu.be/6S0itX_SST8' }]
            },
            {
                id: '5',
                label: 'Authentication (JWT)',
                description: 'Secure your apps with JWT and OAuth.',
                resources: [{ name: 'JWT Auth Tutorial', url: 'https://www.youtube.com/results?search_query=node+js+jwt+authentication' }]
            },
            {
                id: '6',
                label: 'API Design (REST)',
                description: 'Learn best practices for building scalable REST APIs.',
                resources: [{ name: 'REST API Best Practices', url: 'https://www.youtube.com/results?search_query=rest+api+design+principles' }]
            },
            {
                id: '7',
                label: 'Redis & Caching',
                description: 'Optimize performance with in-memory caching.',
                resources: [{ name: 'Redis for Beginners', url: 'https://www.youtube.com/results?search_query=redis+tutorial+for+beginners' }]
            },
            {
                id: '8',
                label: 'Docker & Deployment',
                description: 'Containerize your backend and deploy to the cloud.',
                resources: [{ name: 'Docker Tutorial', url: 'https://youtu.be/3c-iBn73dDE' }]
            }
        ]
    },
    {
        topic: 'DevOps Engineer',
        title: 'DevOps & Cloud Roadmap',
        nodes: [
            {
                id: '1',
                label: 'Linux & Terminal',
                description: 'Master the command line and shell scripting.',
                resources: [{ name: 'Linux for DevOps', url: 'https://www.youtube.com/results?search_query=linux+fundamentals+for+devops' }]
            },
            {
                id: '2',
                label: 'Docker Containerization',
                description: 'Learn to package apps and manage containers.',
                resources: [{ name: 'Docker Full Course', url: 'https://youtu.be/3c-iBn73dDE' }]
            },
            {
                id: '3',
                label: 'Kubernetes Orchestration',
                description: 'Scale and manage container clusters.',
                resources: [{ name: 'Kubernetes Tutorial', url: 'https://youtu.be/S_O_L_k8vS4' }]
            },
            {
                id: '4',
                label: 'CI/CD Pipelines',
                description: 'Automate your testing and deployment workflows.',
                resources: [{ name: 'GitHub Actions Tutorial', url: 'https://www.youtube.com/results?search_query=github+actions+tutorial' }]
            },
            {
                id: '5',
                label: 'Infrastructure as Code',
                description: 'Manage infra with Terraform or Ansible.',
                resources: [{ name: 'Terraform Tutorial', url: 'https://www.youtube.com/results?search_query=terraform+tutorial+for+beginners' }]
            },
            {
                id: '6',
                label: 'Cloud Platforms (AWS)',
                description: 'Learn core cloud services like EC2, S3, and RDS.',
                resources: [{ name: 'AWS Full Course', url: 'https://www.youtube.com/results?search_query=aws+certified+cloud+practitioner+full+course' }]
            },
            {
                id: '7',
                label: 'Monitoring & Logging',
                description: 'Track performance with Prometheus and Grafana.',
                resources: [{ name: 'Prometheus & Grafana', url: 'https://www.youtube.com/results?search_query=prometheus+and+grafana+tutorial' }]
            },
            {
                id: '8',
                label: 'Security & Compliance',
                description: 'Secure your cloud infrastructure and pipelines.',
                resources: [{ name: 'DevSecOps Basics', url: 'https://www.youtube.com/results?search_query=devsecops+fundamentals' }]
            }
        ]
    },
    {
        topic: 'Full-Stack Developer',
        title: 'Full-Stack Developer Roadmap',
        nodes: [
            {
                id: '1',
                label: 'Frontend Fundamentals',
                description: 'Master HTML, CSS, and JavaScript basics.',
                resources: [{ name: 'Full Stack Web Dev', url: 'https://www.youtube.com/results?search_query=full+stack+web+development+course' }]
            },
            {
                id: '2',
                label: 'React & Frontend Frameworks',
                description: 'Build interactive UIs with React.js.',
                resources: [{ name: 'React Full Course', url: 'https://youtu.be/bMknfKXIFA8' }]
            },
            {
                id: '3',
                label: 'Node.js & Backend',
                description: 'Create server-side logic and RESTful APIs.',
                resources: [{ name: 'Node.js Backend', url: 'https://youtu.be/7fjOw8ApZ1w' }]
            },
            {
                id: '4',
                label: 'Database Integration',
                description: 'Connect your apps to SQL or NoSQL databases.',
                resources: [{ name: 'Databases for Beginners', url: 'https://www.youtube.com/results?search_query=database+management+system+tutorial' }]
            },
            {
                id: '5',
                label: 'Auth & State Management',
                description: 'Secure your apps and manage global state.',
                resources: [{ name: 'Auth & Redux', url: 'https://www.youtube.com/results?search_query=full+stack+authentication+and+state+management' }]
            },
            {
                id: '6',
                label: 'Testing & Quality',
                description: 'Write unit and integration tests.',
                resources: [{ name: 'Testing in JS', url: 'https://www.youtube.com/results?search_query=testing+javascript+applications' }]
            },
            {
                id: '7',
                label: 'Deployment & CI/CD',
                description: 'Deploy your full-stack app to the cloud.',
                resources: [{ name: 'Full Stack Deployment', url: 'https://www.youtube.com/results?search_query=deploy+full+stack+app+to+vps' }]
            }
        ]
    },
    {
        topic: 'Data Scientist',
        title: 'Data Science Roadmap',
        nodes: [
            {
                id: '1',
                label: 'Python for Data Science',
                description: 'Learn Python programming and data structures.',
                resources: [{ name: 'Python for Data Science', url: 'https://youtu.be/aqvDTCpNRek' }]
            },
            {
                id: '2',
                label: 'Mathematics & Statistics',
                description: 'Master the math behind machine learning.',
                resources: [{ name: 'Statistics for DS', url: 'https://youtu.be/1T90Y66uSls' }]
            },
            {
                id: '3',
                label: 'Data Analysis (Pandas)',
                description: 'Clean and manipulate data with Pandas and NumPy.',
                resources: [{ name: 'Pandas Tutorial', url: 'https://youtu.be/ZyhVh-qRZPA' }]
            },
            {
                id: '4',
                label: 'Machine Learning',
                description: 'Learn algorithms with Scikit-Learn.',
                resources: [{ name: 'Machine Learning Course', url: 'https://youtu.be/pqNCD_5r0IU' }]
            },
            {
                id: '5',
                label: 'Deep Learning',
                description: 'Build neural networks with TensorFlow or PyTorch.',
                resources: [{ name: 'Deep Learning Specialization', url: 'https://youtu.be/9vUvHIn2v-8' }]
            }
        ]
    },
    {
        topic: 'UI/UX Designer',
        title: 'UI/UX Design Roadmap',
        nodes: [
            {
                id: '1',
                label: 'Design Fundamentals',
                description: 'Learn color theory, typography, and layout.',
                resources: [{ name: 'UI/UX Principles', url: 'https://youtu.be/FTFaQWZBqQ8' }]
            },
            {
                id: '2',
                label: 'Figma Mastery',
                description: 'Master Figma for wireframing and prototyping.',
                resources: [{ name: 'Figma for Beginners', url: 'https://www.youtube.com/results?search_query=figma+full+course' }]
            },
            {
                id: '3',
                label: 'User Research',
                description: 'Understand your users and create personas.',
                resources: [{ name: 'User Research Methods', url: 'https://www.youtube.com/results?search_query=ux+user+research+tutorial' }]
            }
        ]
    }
];

async function seedRoadmaps() {
    try {
        console.log('🌱 Seeding Roadmaps...');
        for (const roadmap of roadmaps) {
            await RoadmapBank.findOneAndUpdate(
                { topic: roadmap.topic },
                roadmap,
                { upsert: true, returnDocument: 'after' }
            );
            console.log(`✅ Seeded: ${roadmap.topic}`);
        }
        console.log('✨ All Roadmaps Seeded Successfully!');
    } catch (err) {
        console.error('❌ Seeding Error:', err.message);
    }
}

module.exports = seedRoadmaps;
