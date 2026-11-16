import Seo from "@/components/Seo";
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface ResearchProject {
  id: number;
  title: string;
  description: string;
  image: string;
  category: string;
}

const researchProjects: ResearchProject[] = [
  {
    id: 1,
    title: 'Advanced Object Detection in Dense Environments',
    description: 'Developing novel deep learning architectures to detect and track objects in crowded urban environments with high accuracy and low latency.',
    image: '/placeholder.png',
    category: 'Computer Vision'
  },
  {
    id: 2,
    title: 'Multimodal Learning for Medical Imaging',
    description: 'Combining various imaging modalities (MRI, CT, ultrasound) with deep learning to improve diagnosis and treatment planning in healthcare.',
    image: '/placeholder.png',
    category: 'Medical AI'
  },
  {
    id: 3,
    title: 'Vision-based Autonomous Navigation',
    description: 'Creating robust vision systems for autonomous vehicles that can handle adverse conditions and complex traffic scenarios.',
    image: '/placeholder.png',
    category: 'Robotics'
  },
  {
    id: 4,
    title: 'Natural Language Processing for Scientific Literature',
    description: 'Building models to automatically extract and summarize knowledge from scientific papers to accelerate research discovery.',
    image: '/placeholder.png',
    category: 'NLP'
  },
  {
    id: 5,
    title: 'Reinforcement Learning for Robotic Manipulation',
    description: 'Training robotic systems to perform complex manipulation tasks through reinforcement learning and imitation learning.',
    image: '/placeholder.png',
    category: 'Robotics'
  },
  {
    id: 6,
    title: 'Few-shot Learning for Image Recognition',
    description: 'Exploring techniques to enable visual recognition systems to learn from minimal labeled examples.',
    image: '/placeholder.png',
    category: 'Computer Vision'
  },
];

export default function ResearchPage() {
  // Group projects by category
  const projectsByCategory = researchProjects.reduce((acc, project) => {
    if (!acc[project.category]) {
      acc[project.category] = [];
    }
    acc[project.category].push(project);
    return acc;
  }, {} as Record<string, ResearchProject[]>);

  const categories = Object.keys(projectsByCategory);

  return (
    <>
      <Seo
        title="Research | CVAR Lab"
        description="Research directions and projects at CVAR Lab: computer vision, machine learning and AI."
      />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-12">
          <h1 className="mb-6 text-4xl font-bold tracking-tight">Research</h1>
          <p className="max-w-3xl text-lg text-muted-foreground">
            Our lab focuses on developing novel algorithms and applications in computer vision, 
            machine learning, and artificial intelligence. We collaborate with industry partners
            and academic institutions to solve real-world problems.
          </p>
        </div>

        {categories.map((category) => (
          <div key={category} className="mb-16">
            <h2 className="mb-6 text-2xl font-bold tracking-tight">{category}</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projectsByCategory[category].map((project) => (
                <Card key={project.id} className="flex h-full flex-col overflow-hidden">
                  <div className="aspect-video relative">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <CardHeader>
                    <CardTitle>{project.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p>{project.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}

        <div className="mt-12 rounded-lg bg-muted p-8 text-center">
          <h2 className="mb-4 text-2xl font-bold">Interested in collaborating?</h2>
          <p className="mb-6 mx-auto max-w-2xl text-muted-foreground">
            We&apos;re always looking for research collaborations with academic institutions and industry partners.
          </p>
          <Button asChild size="lg">
            <Link href="/contact">Contact Us</Link>
          </Button>
        </div>
      </div>
    </>
  );
} 