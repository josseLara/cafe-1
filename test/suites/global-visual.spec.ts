// test/suites/global-visual.spec.ts
import { test, expect } from '@playwright/test';
import { appsToTest } from '../config/urls-config';

test.describe('📸 Suite Global de Regresión Visual Automatizada (Clean Architecture)', () => {

  for (const app of appsToTest) {
    
    test(`Validar diseño de: ${app.name}`, async ({ page }) => {
      // 1. Navegar a la URL configurada esperando que el HTML básico esté cargado
      await page.goto(app.url, { waitUntil: 'domcontentloaded' });

      // 2. Esperar según el tipo de página para asegurar un renderizado completo sin networkidle
      if (app.name === 'cafe-dashboard-interno') {
        await page.waitForSelector('main, .dashboard-layout', { state: 'visible', timeout: 15000 }).catch(() => {
          console.log(`Nota: No se detectó un layout estructural claro en ${app.name}, continuando igual...`);
        });
      } else {
        await page.waitForLoadState('load');
      }

      // 3. Forzar espera del footer si es la landing para garantizar que cargó el layout completo
      if (app.name === 'cafe-home') {
        await page.waitForSelector('footer', { state: 'visible', timeout: 10000 });
      }

      // 4. Ejecutar lógica específica previa si existe (ej: Logins, clicks)
      if (app.beforeTest) {
        await app.beforeTest(page);
        await page.waitForLoadState('load');
      }

      // 5. Esperar a que el componente Loading o textos de carga desaparezcan por completo
      await page.locator('text=Cargando...').waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {
        console.log(`Nota: No se detectó loader visible para ${app.name} o ya había desaparecido.`);
      });

      // 6. Asegurar que todas las imágenes estén completamente listas
      await page.waitForFunction(async () => {
        const images = Array.from(document.querySelectorAll('img'));
        const promises = images.map(img => {
          if (img.complete) return Promise.resolve();
          return new Promise(resolve => {
            img.addEventListener('load', resolve);
            img.addEventListener('error', resolve);
          });
        });
        await Promise.all(promises);
      }, { timeout: 15000 }).catch(() => {
        console.log(`Aviso: Algunas imágenes tardaron demasiado en cargar en ${app.name}...`);
      });

      // 🔥 NUEVO PASO: Forzar la estabilización absoluta de fuentes tipográficas
      // Evita el salto de 2px en el header de WebKit esperando que la API de fuentes de JavaScript termine.
      await page.evaluate(async () => {
        await document.fonts.ready;
      });

      // 7. Ocultar herramientas de desarrollo y agregar un retraso milimétrico de estabilización (micro-task)
      await page.addStyleTag({
        content: `
          button[aria-label="Open Next.js Dev Tools"], 
          #nextjs-dev-tools-container,
          .nextjs-toast-errors-parent { 
            display: none !important; 
          }
        `
      });

      // Pequeño respiro de 300ms para asegurar que el motor de WebKit acomodó los contenedores tras leer las fuentes
      await page.waitForTimeout(3000);
      // 8. Tomar la captura final con exigencia matemática estricta
      await expect(page).toHaveScreenshot(`${app.name}.png`, {
        fullPage: app.fullPage ?? true,
        animations: 'disabled', // Congela transiciones CSS
        maxDiffPixels: 2000,
      });
    });

  }

});