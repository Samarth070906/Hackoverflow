const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Starting seed...')

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 12)
    const admin = await prisma.user.upsert({
        where: { email: 'admin@campus.edu' },
        update: {},
        create: {
            email: 'admin@campus.edu',
            passwordHash: adminPassword,
            firstName: 'Admin',
            lastName: 'User',
            role: 'admin',
            department: 'Administration',
            isEmailVerified: true,
        }
    })
    console.log('✅ Created admin user:', admin.email)

    // Create organizer users
    const organizerPassword = await bcrypt.hash('organizer123', 12)
    const organizers = await Promise.all([
        prisma.user.upsert({
            where: { email: 'john.doe@campus.edu' },
            update: {},
            create: {
                email: 'john.doe@campus.edu',
                passwordHash: organizerPassword,
                firstName: 'John',
                lastName: 'Doe',
                role: 'organizer',
                department: 'Computer Science',
                yearOfStudy: 3,
                isEmailVerified: true,
            }
        }),
        prisma.user.upsert({
            where: { email: 'jane.smith@campus.edu' },
            update: {},
            create: {
                email: 'jane.smith@campus.edu',
                passwordHash: organizerPassword,
                firstName: 'Jane',
                lastName: 'Smith',
                role: 'organizer',
                department: 'Electronics',
                yearOfStudy: 4,
                isEmailVerified: true,
            }
        }),
    ])
    console.log('✅ Created organizer users')

    // Create participant users
    const participantPassword = await bcrypt.hash('user123', 12)
    const participants = await Promise.all([
        prisma.user.upsert({
            where: { email: 'student1@campus.edu' },
            update: {},
            create: {
                email: 'student1@campus.edu',
                passwordHash: participantPassword,
                firstName: 'Alex',
                lastName: 'Johnson',
                role: 'participant',
                department: 'Mechanical',
                yearOfStudy: 2,
                isEmailVerified: true,
            }
        }),
        prisma.user.upsert({
            where: { email: 'student2@campus.edu' },
            update: {},
            create: {
                email: 'student2@campus.edu',
                passwordHash: participantPassword,
                firstName: 'Emily',
                lastName: 'Brown',
                role: 'participant',
                department: 'Civil',
                yearOfStudy: 1,
                isEmailVerified: true,
            }
        }),
    ])
    console.log('✅ Created participant users')

    // Create clubs
    const clubs = await Promise.all([
        prisma.club.upsert({
            where: { slug: 'coding-club' },
            update: {},
            create: {
                name: 'Coding Club',
                slug: 'coding-club',
                description: 'A club dedicated to programming, algorithms, and competitive coding.',
                clubType: 'technical',
                createdById: organizers[0].id,
            }
        }),
        prisma.club.upsert({
            where: { slug: 'robotics-club' },
            update: {},
            create: {
                name: 'Robotics Club',
                slug: 'robotics-club',
                description: 'Building the future with robots!',
                clubType: 'technical',
                createdById: organizers[1].id,
            }
        }),
        prisma.club.upsert({
            where: { slug: 'music-club' },
            update: {},
            create: {
                name: 'Music Club',
                slug: 'music-club',
                description: 'Express yourself through music!',
                clubType: 'cultural',
                createdById: admin.id,
            }
        }),
    ])
    console.log('✅ Created clubs')

    // Create events
    const now = new Date()
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    const events = await Promise.all([
        prisma.event.upsert({
            where: { slug: 'hackathon-2024' },
            update: {},
            create: {
                title: 'Campus Hackathon 2024',
                slug: 'hackathon-2024',
                description: 'Join us for a 24-hour coding marathon!',
                eventType: 'competition',
                startDate: nextWeek,
                endDate: new Date(nextWeek.getTime() + 24 * 60 * 60 * 1000),
                venue: 'Main Auditorium',
                capacity: 200,
                visibility: 'public',
                status: 'published',
                isRegistrationRequired: true,
                createdById: organizers[0].id,
                approvedById: admin.id,
                approvedAt: now,
            }
        }),
        prisma.event.upsert({
            where: { slug: 'web-dev-workshop' },
            update: {},
            create: {
                title: 'Web Development Workshop',
                slug: 'web-dev-workshop',
                description: 'Learn modern web development with React and Next.js.',
                eventType: 'workshop',
                startDate: tomorrow,
                endDate: new Date(tomorrow.getTime() + 4 * 60 * 60 * 1000),
                venue: 'Lab 101',
                capacity: 50,
                visibility: 'public',
                status: 'published',
                isRegistrationRequired: true,
                createdById: organizers[0].id,
                approvedById: admin.id,
                approvedAt: now,
            }
        }),
    ])
    console.log('✅ Created events')

    // Create resources
    await Promise.all([
        prisma.resource.upsert({
            where: { id: 'resource-auditorium' },
            update: {},
            create: {
                id: 'resource-auditorium',
                name: 'Main Auditorium',
                resourceType: 'room',
                category: 'lecture_hall',
                description: 'Large auditorium with 500 seating capacity.',
                location: 'Block A, Ground Floor',
                capacity: 500,
                requiresApproval: true,
            }
        }),
        prisma.resource.upsert({
            where: { id: 'resource-seminar-hall-1' },
            update: {},
            create: {
                id: 'resource-seminar-hall-1',
                name: 'Seminar Hall 1',
                resourceType: 'room',
                category: 'seminar_room',
                description: 'Modern seminar room with 100 seating capacity.',
                location: 'Block B, 2nd Floor',
                capacity: 100,
                requiresApproval: true,
            }
        }),
        prisma.resource.upsert({
            where: { id: 'resource-computer-lab' },
            update: {},
            create: {
                id: 'resource-computer-lab',
                name: 'Computer Lab 101',
                resourceType: 'room',
                category: 'lab',
                description: 'State-of-the-art computer lab with 50 workstations.',
                location: 'Block C, 1st Floor',
                capacity: 50,
                requiresApproval: true,
            }
        }),
    ])
    console.log('✅ Created resources')

    console.log('\n🎉 Seed completed successfully!')
    console.log('\n📝 Test Accounts:')
    console.log('   Admin: admin@campus.edu / admin123')
    console.log('   Organizer: john.doe@campus.edu / organizer123')
    console.log('   Participant: student1@campus.edu / user123')
}

main()
    .catch((e) => {
        console.error('❌ Seed error:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
