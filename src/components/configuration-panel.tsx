'use client';

import type { DisplayContentOutput } from "@/ai/flows/dynamic-content-display";
import type { Slide } from "@/lib/types";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import React from "react";
import { AlumotionLogo } from "@/components/logo";
import { ConfigurationSummary } from "./configuration-summary";

interface ConfigurationPanelProps {
  content: DisplayContentOutput;
  slides: Slide[];
}

const DefaultContent = () => (
    <Card className="h-full w-full overflow-y-auto shadow-xl rounded-2xl border-border/50">
        <CardContent className="p-8">
            <AlumotionLogo className="h-12 w-auto mb-6" />
            <CardTitle className="font-headline text-2xl mb-2">Configuratore Conversazionale</CardTitle>
            <CardDescription className="text-base mb-6">
                Interagisci con il nostro assistente AI nel pannello di chat per scoprire e configurare la soluzione di automazione perfetta per le tue esigenze.
                <br/><br/>
                Il nostro assistente è pronto ad aiutarti!
            </CardDescription>
            <div className="aspect-video rounded-lg overflow-hidden border">
                    <iframe
                    className="w-full h-full"
                    src="https://www.youtube.com/embed/KW-qlTdpHbE"
                    title="Video Alumotion di Benvenuto"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    ></iframe>
            </div>
        </CardContent>
    </Card>
);

const PrimaryContent = ({ content, slides, setApi }: { content: DisplayContentOutput, slides: Slide[], setApi: (api: CarouselApi) => void }) => {
    switch (content.contentType) {
      case 'slide':
        return (
          <Carousel setApi={setApi} className="w-full h-full" opts={{loop: true}}>
            <CarouselContent>
              {slides.map((slide, index) => (
                <CarouselItem key={index}>
                  <div className="p-1 h-full">
                    <Card className="h-full flex flex-col justify-center items-center overflow-hidden shadow-2xl rounded-2xl border-none">
                      <CardContent className="relative w-full h-full flex flex-col justify-end p-8">
                        <Image src={slide.image} alt={slide.title} fill objectFit="cover" className="z-0" data-ai-hint={slide.hint} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10"></div>
                        <div className="text-white z-20">
                            <h2 className="text-4xl lg:text-5xl font-headline font-bold drop-shadow-lg">{slide.title}</h2>
                            <p className="mt-2 text-lg lg:text-xl max-w-prose drop-shadow-md">{slide.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-4 text-primary" />
            <CarouselNext className="right-4 text-primary" />
          </Carousel>
        );
      case 'image':
        return content.contentUrl && (
          <Card className="h-full w-full flex flex-col justify-center items-center overflow-hidden shadow-2xl rounded-2xl border-none">
            <div className="relative w-full h-full">
                <Image src={content.contentUrl} alt={content.contentText || 'Contenuto dinamico'} fill objectFit="cover" data-ai-hint="industrial machinery"/>
                {content.contentText && <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 to-transparent"><p className="text-white text-lg font-semibold drop-shadow-md">{content.contentText}</p></div>}
            </div>
          </Card>
        );
      case 'video':
        return content.contentUrl && (
           <Card className="h-full w-full flex flex-col justify-center items-center overflow-hidden shadow-2xl rounded-2xl border-none aspect-video">
             <iframe
               className="w-full h-full"
               src={content.contentUrl}
               title={content.contentText || "Video player di YouTube"}
               allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
               allowFullScreen
             ></iframe>
           </Card>
        );
      case 'html':
        return content.contentText && (
            <Card className="h-full w-full overflow-y-auto shadow-2xl rounded-2xl border-none">
                <CardContent className="p-8">
                   <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: content.contentText }} />
                </CardContent>
            </Card>
        );
      default:
        return <DefaultContent />;
    }
}


export function ConfigurationPanel({ content, slides }: ConfigurationPanelProps) {
  const [api, setApi] = React.useState<CarouselApi>()
 
  React.useEffect(() => {
    if (api && content.contentType === 'slide' && typeof content.slideNumber === 'number') {
      api.scrollTo(content.slideNumber, false)
    }
  }, [api, content])
  
  const showDefaultContent = content.contentType === 'text' && !content.contextualContent && !content.configuration;
  const showContextualArea = content.contextualContent || content.configuration;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center animate-fade-in bg-transparent gap-1">
      <div className="flex-1 min-h-0 w-full">
         {showDefaultContent ? <DefaultContent /> : <PrimaryContent content={content} slides={slides} setApi={setApi} />}
      </div>
      {showContextualArea && (
        <div className="flex-shrink-0 w-full border-t mt-1 pt-1 max-h-[450px] overflow-y-auto">
             <Card className="shadow-none border-border/50 bg-card">
                <CardContent className="p-4 space-y-4">
                  <ConfigurationSummary configuration={content.configuration} />
                  {content.contextualContent && (
                    <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: content.contextualContent }} />
                  )}
                </CardContent>
            </Card>
        </div>
      )}
    </div>
  )
}
