# 🎭 Suite de Pruebas de Regresión Visual (Arquitectura Limpia)

Este módulo gestiona las pruebas visuales automatizadas de nuestras aplicaciones utilizando **Playwright**. Está diseñado bajo los principios de **Arquitectura Limpia (Clean Architecture)** para separar la configuración, las acciones de negocio y el motor de ejecución, garantizando escalabilidad y robustez.

## 📁 Estructura del Módulo

```text
📁 tests/
  ├── 📁 config/
  │     └── 📄 apps.config.ts        # Declaración de URLs y flujos a probar
  ├── 📁 core/
  │     └── 📄 types.ts              # Tipos globales y contratos del sistema
  ├── 📁 pages/
  │     └── 📄 auth.actions.ts       # Scripts e interacciones reutilizables (Login, clicks)
  └── 📁 suites/
        └── 📄 global-visual.spec.ts # Motor ejecutor agnóstico de Playwright


# 1. Crear o Actualizar las capturas "Master" (Fotos oficiales)
npx playwright test --update-snapshots

# 2. Ejecutar la comparación en el día a día (Modo estricto 100%)
npx playwright test

# 3. Ver reporte visual interactivo en caso de error (Diff en rosa)
npx playwright show-report



##  🤖 Prompt Maestro para Expansión con IA

Actúa como un Desarrollador Senior Experto en Playwright y Arquitectura Limpia. 
Mi proyecto utiliza un motor de pruebas visuales parametrizado con la siguiente estructura:

1. core/types.ts: Define 'VisualTestConfig' con name, url, fullPage y un callback opcional 'beforeTest?: (page: Page) => Promise<void>'.
2. suites/global-visual.spec.ts: Un runner agnóstico que recorre las apps configuradas, ejecuta 'beforeTest(page)' si existe, y toma un screenshot.
3. pages/: Almacena clases estáticas con acciones de interacción (ej: AuthActions.loginToPayload).
4. config/apps.config.ts: Array donde se registran los objetos que cumplen con 'VisualTestConfig'.

[INSTRUCCIÓN]: Necesito agregar un nuevo escenario de prueba. Por favor, genérame:
1. El código de la acción/interacción en la capa 'pages/' (si requiere interactuar con botones, formularios o esperas complejas antes de la foto).
2. El objeto de configuración exacto listo para copiar y pegar en 'config/apps.config.ts', asociando su respectivo 'beforeTest'.

Aquí están los detalles del nuevo escenario que quiero probar:
- Nombre identificador: [Coloca el nombre, ej: cafe-dashboard-productos]
- URL base: [Coloca la URL, ej: http://localhost:3000/dashboard/products]
- Qué interacciones debe hacer antes de la foto: [Ej: Hacer click en el botón "Nuevo Producto", esperar que abra el modal, etc.]