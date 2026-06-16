import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'      
import 'dotenv/config' 

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL no está definida en las variables de entorno")
}

// El adaptador de Prisma 7 espera una instancia de Pool de 'pg'
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)

// Le pasamos el adaptador listo al cliente
const prisma = new PrismaClient({ adapter })
async function main() {
    console.log('🌱 Iniciando seeding...')

    // Datos del admin por defecto
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@mail.com'
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!'
    const adminName = process.env.ADMIN_NAME || 'Administrador'

    // Verificar si ya existe un admin
    const existingAdmin = await prisma.user.findFirst({
        where: {
            OR: [
                { email: adminEmail },
                { role: 'ADMIN' }
            ]
        }
    })

    if (existingAdmin) {
        console.log(' El usuario administrador ya existe')

        // Opcional: Actualizar contraseña si se necesita
        if (process.env.FORCE_ADMIN_UPDATE === 'true') {
            const hashedPassword = await bcrypt.hash(adminPassword, 10)
            await prisma.user.update({
                where: { id: existingAdmin.id },
                data: {
                    password: hashedPassword,
                    name: adminName
                }
            })
            console.log(' Administrador actualizado')
        }
    } else {
        // Crear nuevo admin
        const hashedPassword = await bcrypt.hash(adminPassword, 10)

        const admin = await prisma.user.create({
            data: {
                email: adminEmail,
                password: hashedPassword,
                name: adminName,
                role: 'ADMIN',
            }
        })

        console.log(' Administrador creado exitosamente:')
        console.log(`   Email: ${admin.email}`)
        console.log(`   Nombre: ${admin.name}`)
        console.log(`   Rol: ${admin.role}`)
    }

    // Opcional: Crear usuario demo
    const demoEmail = 'demo@example.com'
    const demoUser = await prisma.user.findUnique({
        where: { email: demoEmail }
    })

    if (!demoUser) {
        const hashedPassword = await bcrypt.hash('Demo123!', 10)
        await prisma.user.create({
            data: {
                email: demoEmail,
                password: hashedPassword,
                name: 'Usuario Demo',
                role: 'USER',
            }
        })
        console.log('👤 Usuario demo creado: demo@example.com / Demo123!')
    }
}

main()
    .catch((e) => {
        console.error('Error en el seeding:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })