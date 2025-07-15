'use client'
import { Configurator } from "@/components/configurator";

export default function Home() {
  return (
    <main className="container mx-auto p-4 md:p-8 flex items-center justify-center min-h-screen">
        <Configurator />
    </main>
  );
}
