import { defineConfig } from 'prisma/config'
import dotenv from 'dotenv'

// Forzamos la carga del archivo .env antes de definir la config
dotenv.config()

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL no está definida en las variables de entorno")
}

export default defineConfig({
  datasource: {
    url: process.env.DATABASE_URL,
  },
})