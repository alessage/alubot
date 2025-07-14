import { Configurator } from "@/components/configurator";
import { ConfigurationPanel } from "@/components/configuration-panel";
import type { Slide } from "@/lib/types";

const ALL_SLIDES: Slide[] = [
  { image: 'https://placehold.co/1200x800.png', title: 'Welcome to Alumotion', description: 'Your partner in industrial automation.', hint: 'automation solution' },
  { image: 'https://placehold.co/1200x800.png', title: 'Robotics & Handling', description: 'Advanced solutions for material handling and assembly.', hint: 'robotics handling' },
  { image: 'https://placehold.co/1200x800.png', title: 'Linear Motion Systems', description: 'Precision and speed with our linear actuators and guides.', hint: 'linear motion' },
  { image: 'https://placehold.co/1200x800.png', title: 'Conveyor Systems', description: 'Flexible and efficient transport for any production line.', hint: 'conveyor systems' },
  { image: 'https://placehold.co/1200x800.png', title: 'Machine Guarding', description: 'Safety solutions to protect your personnel and equipment.', hint: 'machine guarding' },
  { image: 'https://placehold.co/1200x800.png', title: 'Let\'s Talk About Your Project', description: 'Provide us with some details to get a tailored quote.', hint: 'project quote' },
];


export default function Home() {
  return (
    <main className="container mx-auto p-4 md:p-8">
      <Configurator />
      <section className="mt-8">
        <h2 className="text-3xl font-bold text-center mb-6 font-headline">Our Solutions</h2>
        <ConfigurationPanel content={{ contentType: 'slide', slideNumber: 0 }} slides={ALL_SLIDES} />
      </section>
    </main>
  );
}
