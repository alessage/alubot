import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Facebook, Twitter, Instagram, Youtube, Linkedin, ChevronDown } from 'lucide-react';
import { AlumotionLogo } from '@/components/logo';

export const metadata: Metadata = {
  title: 'Soluzioni di Automazione Industriale | Alumotion',
  description: 'Scopri le soluzioni di automazione, i cobot e i sistemi di visione Alumotion.',
};

const navLinks = [
  { name: 'Home' },
  { name: 'Alumotion', dropdown: true },
  { name: 'Soluzioni' , active: true },
  { name: 'Prodotti' },
  { name: 'Brand', dropdown: true },
  { name: 'Settori' },
  { name: 'Servizi' },
  { name: 'Risorse e Formazione', dropdown: true },
  // { name: 'Contatti' },
];


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&family=Poppins:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-gray-50">
        <header className="bg-white sticky top-0 z-50 shadow-sm">
          {/* Top Bar */}
          <div className="bg-[#fcf1f2]">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-12">
              <div className="flex items-center gap-2">
                <a href="#" className="text-primary hover:text-primary/80 transition-colors"><Facebook size={20} /></a>
                <a href="#" className="text-primary hover:text-primary/80 transition-colors"><Twitter size={20} /></a>
                <a href="#" className="text-primary hover:text-primary/80 transition-colors"><Instagram size={20} /></a>
                <a href="#" className="text-primary hover:text-primary/80 transition-colors"><Youtube size={20} /></a>
                <a href="#" className="text-primary hover:text-primary/80 transition-colors"><Linkedin size={20} /></a>
              </div>
              <div className="flex items-center gap-2">
                 <Button variant="default" size="sm" className="rounded-full">Guida all'acquisto</Button>
                 <Button variant="default" size="sm" className="rounded-full">Supporto & Assistenza</Button>
              </div>
            </div>
          </div>
          {/* Main Navigation */}
          <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
              <div className="flex-shrink-0">
                <Image src="https://marcog340.sg-host.com/wp-content/uploads/2025/05/logo-alumotion.png" alt="Alumotion Logo" width={170} height={34} />
              </div>
              <div className="hidden md:flex md:items-center md:space-x-6">
                 {navLinks.map(link => (
                    <a key={link.name} href="#" className={`flex items-center gap-1 font-semibold transition-colors ${link.active ? 'text-primary' : 'text-gray-600 hover:text-primary'}`}>
                      {link.name}
                      {link.dropdown && <ChevronDown size={16} />}
                    </a>
                  ))}
              </div>
            </div>
          </nav>
        </header>
        {children}
        <Toaster />
        <footer className="bg-gray-800 text-white">
          <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <AlumotionLogo className="h-10 w-auto"/>
                <p className="mt-4 text-sm text-gray-400">© 2024 Alumotion. Tutti i diritti riservati.</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold tracking-wider uppercase">Alumotion S.r.l.</h3>
                <p className="mt-4 text-sm text-gray-400">Via IV Novembre, 2/4 - 20065, Inzago (MI)</p>
              </div>
               <div>
                <h3 className="text-sm font-semibold tracking-wider uppercase">Contatti</h3>
                <p className="mt-4 text-sm text-gray-400">info@alumotion.eu</p>
                <p className="text-sm text-gray-400">Tel: +39 02.9548383</p>
              </div>
               <div>
                <h3 className="text-sm font-semibold tracking-wider uppercase">Seguici</h3>
                 <div className="flex items-center gap-3 mt-4">
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><Facebook size={20} /></a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><Twitter size={20} /></a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><Instagram size={20} /></a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><Youtube size={20} /></a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><Linkedin size={20} /></a>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
