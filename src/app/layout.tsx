import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import 'regenerator-runtime/runtime';
import { AlumotionLogo } from '@/components/logo';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Soluzioni di Automazione Industriale | Alumotion',
  description: 'Scopri le soluzioni di automazione, i cobot e i sistemi di visione Alumotion.',
};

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
        <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
              <div className="flex-shrink-0">
                <AlumotionLogo className="h-10 w-auto" />
              </div>
              <div className="hidden md:flex md:items-center md:space-x-8">
                <a href="#" className="text-gray-600 hover:text-primary transition-colors font-medium">Prodotti</a>
                <a href="#" className="text-gray-600 hover:text-primary transition-colors font-medium">Brand</a>
                <a href="#" className="text-gray-600 hover:text-primary transition-colors font-medium">Servizi</a>
                <a href="#" className="text-gray-600 hover:text-primary transition-colors font-medium">News</a>
              </div>
              <div className="flex items-center gap-2">
                 <Button variant="outline" size="sm">Contattaci</Button>
                 <Button variant="default" size="sm">Sei un cliente?</Button>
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
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
