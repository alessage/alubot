import type { DisplayContentOutput } from "@/ai/flows/dynamic-content-display";

export type ChoiceButton = {
  text: string;
  payload: string;
}

export type Message = {
  id: string;
  sender: 'user' | 'bot';
  text?: string;
  content?: DisplayContentOutput;
  isLoading?: boolean;
  buttons?: ChoiceButton[];
  isHidden?: boolean;
};

export type Slide = {
  image: string;
  title: string;
  description: string;
  hint: string;
};
