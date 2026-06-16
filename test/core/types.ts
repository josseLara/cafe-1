import { Page } from '@playwright/test';

export interface VisualTestConfig {
  name: string;
  url: string;
  fullPage?: boolean;
  // Inyección de lógica personalizada para ejecutar antes de la foto
  beforeTest?: (page: Page) => Promise<void>; 
}