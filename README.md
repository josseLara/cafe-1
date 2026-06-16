
## 📝 Versión Resumida (si prefieres algo más corto)

```markdown
# Reba Café ☕

Sistema de gestión integral para cafeterías y bares desarrollado con Next.js 16, TypeScript y PostgreSQL.

## ✨ Características

- **Dashboard interactivo** con estadísticas y gráficos en tiempo real
- **Gestión de productos** con control de inventario y categorías
- **Gestión de mesas** con plano interactivo y reservas
- **Pedidos online** con seguimiento y código QR
- **Sistema de ventas** con historial y reportes
- **Gestión de usuarios** con roles y permisos
- **Sucursales** con mapa interactivo y geolocalización
- **Actualizaciones en tiempo real** con WebSockets

## 🛠️ Stack Tecnológico

| Tecnología | Uso |
|------------|-----|
| Next.js 16 | Framework principal |
| TypeScript | Tipado estático |
| PostgreSQL | Base de datos |
| Prisma | ORM |
| Tailwind CSS | Estilos |
| Socket.IO | Comunicación en tiempo real |
| JWT | Autenticación |
| Recharts | Gráficos |

## 🚀 Instalación Rápida

```bash
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev


##


src/
├── app/
│   └── api/
│       └── v1/
│           └── products/
│               ├── route.ts              # Maneja GET (all) y POST
│               └── [id]/
│                   └── route.ts          # Maneja GET (by ID), PUT, PATCH y DELETE
└── features/
    └── products/
        ├── data-access/
        │   └── products.repository.ts    # Comunicación directa con Prisma
        ├── schemas/
        │   └── product.schema.ts         # DTOs y validaciones con Zod
        └── api/                          # Handlers funcionales aislados
            ├── get-products.ts
            ├── create-product.ts
            ├── get-product-by-id.ts
            ├── update-product.ts
            ├── toggle-publish.ts
            └── delete-product.ts