import { Configurator } from "@/components/configurator";
import type { Slide } from "@/lib/types";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";

const ALL_SOLUTIONS: Slide[] = [
  { image: 'https://placehold.co/600x400.png', title: 'Robotics & Handling', description: 'Advanced solutions for material handling and assembly.', hint: 'robotics handling' },
  { image: 'https://placehold.co/600x400.png', title: 'Linear Motion Systems', description: 'Precision and speed with our linear actuators and guides.', hint: 'linear motion' },
  { image: 'https://placehold.co/600x400.png', title: 'Conveyor Systems', description: 'Flexible and efficient transport for any production line.', hint: 'conveyor systems' },
  { image: 'https://placehold.co/600x400.png', title: 'Machine Guarding', description: 'Safety solutions to protect your personnel and equipment.', hint: 'machine guarding' },
];

export default function Home() {
  return (
    <main className="container mx-auto p-4 md:p-8">
      <Configurator />
      <section className="mt-12">
        <h2 className="text-3xl font-bold text-center mb-8 font-headline">Our Solutions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ALL_SOLUTIONS.map((solution, index) => (
            <Card key={index} className="overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300">
              <div className="relative aspect-[4/3]">
                <Image src={solution.image} alt={solution.title} fill objectFit="cover" data-ai-hint={solution.hint} />
              </div>
              <CardContent className="p-4">
                <CardTitle className="font-headline text-lg mb-1">{solution.title}</CardTitle>
                <CardDescription className="text-sm">{solution.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
