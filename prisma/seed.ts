import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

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
                description: 'A club dedicated to programming, algorithms, and competitive coding. We organize hackathons, coding contests, and technical workshops.',
                clubType: 'technical',
                createdById: organizers[0].id,
                logoUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=200',
                websiteUrl: 'https://codingclub.campus.edu',
            }
        }),
        prisma.club.upsert({
            where: { slug: 'robotics-club' },
            update: {},
            create: {
                name: 'Robotics Club',
                slug: 'robotics-club',
                description: 'Building the future with robots! We work on autonomous systems, drone technology, and participate in national robotics competitions.',
                clubType: 'technical',
                createdById: organizers[1].id,
                logoUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=200',
            }
        }),
        prisma.club.upsert({
            where: { slug: 'music-club' },
            update: {},
            create: {
                name: 'Music Club',
                slug: 'music-club',
                description: 'Express yourself through music! We organize concerts, jam sessions, and music workshops for all genres.',
                clubType: 'cultural',
                createdById: admin.id,
                logoUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=200',
            }
        }),
        prisma.club.upsert({
            where: { slug: 'sports-council' },
            update: {},
            create: {
                name: 'Sports Council',
                slug: 'sports-council',
                description: 'Promoting sports and fitness across campus. We organize inter-college tournaments, fitness challenges, and sports events.',
                clubType: 'sports',
                createdById: admin.id,
                logoUrl: 'https://images.unsplash.com/photo-1461896836934- voices.jpg?w=200',
            }
        }),
        prisma.club.upsert({
            where: { slug: 'photography-club' },
            update: {},
            create: {
                name: 'Photography Club',
                slug: 'photography-club',
                description: 'Capture moments that matter. Learn photography, editing, and visual storytelling with fellow enthusiasts.',
                clubType: 'cultural',
                createdById: organizers[0].id,
                logoUrl: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=200',
            }
        }),
    ])
    console.log('✅ Created clubs')

    // Add members to clubs
    await Promise.all([
        prisma.clubMember.upsert({
            where: { clubId_userId: { clubId: clubs[0].id, userId: organizers[0].id } },
            update: {},
            create: { clubId: clubs[0].id, userId: organizers[0].id, role: 'president' }
        }),
        prisma.clubMember.upsert({
            where: { clubId_userId: { clubId: clubs[0].id, userId: participants[0].id } },
            update: {},
            create: { clubId: clubs[0].id, userId: participants[0].id, role: 'member' }
        }),
        prisma.clubMember.upsert({
            where: { clubId_userId: { clubId: clubs[1].id, userId: organizers[1].id } },
            update: {},
            create: { clubId: clubs[1].id, userId: organizers[1].id, role: 'president' }
        }),
        prisma.clubMember.upsert({
            where: { clubId_userId: { clubId: clubs[1].id, userId: participants[1].id } },
            update: {},
            create: { clubId: clubs[1].id, userId: participants[1].id, role: 'member' }
        }),
    ])
    console.log('✅ Added club members')

    // Create events
    const now = new Date()
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    const events = await Promise.all([
        prisma.event.upsert({
            where: { slug: 'hackathon-2024' },
            update: {},
            create: {
                title: 'Campus Hackathon 2024',
                slug: 'hackathon-2024',
                description: 'Join us for a 24-hour coding marathon! Build innovative solutions, win exciting prizes, and network with industry professionals.',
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
                posterUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800',
            }
        }),
        prisma.event.upsert({
            where: { slug: 'web-dev-workshop' },
            update: {},
            create: {
                title: 'Web Development Workshop',
                slug: 'web-dev-workshop',
                description: 'Learn modern web development with React, Next.js, and Tailwind CSS. Perfect for beginners and intermediate developers.',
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
                posterUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
            }
        }),
        prisma.event.upsert({
            where: { slug: 'robotics-demo' },
            update: {},
            create: {
                title: 'Robotics Demo Day',
                slug: 'robotics-demo',
                description: 'Watch our robots in action! Live demonstrations of autonomous vehicles, drones, and robotic arms.',
                eventType: 'seminar',
                startDate: nextMonth,
                endDate: new Date(nextMonth.getTime() + 3 * 60 * 60 * 1000),
                venue: 'Innovation Center',
                capacity: 100,
                visibility: 'public',
                status: 'published',
                isRegistrationRequired: false,
                createdById: organizers[1].id,
                approvedById: admin.id,
                approvedAt: now,
                posterUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800',
            }
        }),
        prisma.event.upsert({
            where: { slug: 'music-night-2024' },
            update: {},
            create: {
                title: 'Music Night 2024',
                slug: 'music-night-2024',
                description: 'An evening of melodies and memories. Live performances by campus bands and solo artists.',
                eventType: 'social',
                startDate: new Date(nextWeek.getTime() + 3 * 24 * 60 * 60 * 1000),
                endDate: new Date(nextWeek.getTime() + 3 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000),
                venue: 'Open Air Theater',
                capacity: 500,
                visibility: 'public',
                status: 'pending',
                isRegistrationRequired: false,
                createdById: admin.id,
                posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800',
            }
        }),
    ])
    console.log('✅ Created events')

    // Link events to clubs
    await Promise.all([
        prisma.eventClub.upsert({
            where: { eventId_clubId: { eventId: events[0].id, clubId: clubs[0].id } },
            update: {},
            create: { eventId: events[0].id, clubId: clubs[0].id, isPrimaryOrganizer: true }
        }),
        prisma.eventClub.upsert({
            where: { eventId_clubId: { eventId: events[1].id, clubId: clubs[0].id } },
            update: {},
            create: { eventId: events[1].id, clubId: clubs[0].id, isPrimaryOrganizer: true }
        }),
        prisma.eventClub.upsert({
            where: { eventId_clubId: { eventId: events[2].id, clubId: clubs[1].id } },
            update: {},
            create: { eventId: events[2].id, clubId: clubs[1].id, isPrimaryOrganizer: true }
        }),
        prisma.eventClub.upsert({
            where: { eventId_clubId: { eventId: events[3].id, clubId: clubs[2].id } },
            update: {},
            create: { eventId: events[3].id, clubId: clubs[2].id, isPrimaryOrganizer: true }
        }),
    ])
    console.log('✅ Linked events to clubs')

    // Create resources
    const resources = await Promise.all([
        prisma.resource.upsert({
            where: { id: 'resource-auditorium' },
            update: {},
            create: {
                id: 'resource-auditorium',
                name: 'Main Auditorium',
                resourceType: 'room',
                category: 'lecture_hall',
                description: 'Large auditorium with 500 seating capacity, equipped with projector, sound system, and air conditioning.',
                location: 'Block A, Ground Floor',
                capacity: 500,
                amenities: JSON.stringify(['projector', 'sound_system', 'ac', 'wifi', 'stage']),
                requiresApproval: true,
                imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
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
                description: 'Modern seminar room with 100 seating capacity, perfect for workshops and presentations.',
                location: 'Block B, 2nd Floor',
                capacity: 100,
                amenities: JSON.stringify(['projector', 'whiteboard', 'ac', 'wifi']),
                requiresApproval: true,
                imageUrl: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?w=800',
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
                description: 'State-of-the-art computer lab with 50 workstations, high-speed internet, and latest software.',
                location: 'Block C, 1st Floor',
                capacity: 50,
                amenities: JSON.stringify(['computers', 'projector', 'ac', 'wifi']),
                requiresApproval: true,
                imageUrl: 'https://images.unsplash.com/photo-1571786256017-aee7a0c009b6?w=800',
            }
        }),
        prisma.resource.upsert({
            where: { id: 'resource-projector' },
            update: {},
            create: {
                id: 'resource-projector',
                name: 'Portable Projector',
                resourceType: 'equipment',
                category: 'projector',
                description: 'High-definition portable projector with wireless connectivity.',
                location: 'Media Center',
                amenities: JSON.stringify(['hdmi', 'usb', 'wireless']),
                requiresApproval: false,
                imageUrl: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800',
            }
        }),
        prisma.resource.upsert({
            where: { id: 'resource-camera' },
            update: {},
            create: {
                id: 'resource-camera',
                name: 'DSLR Camera Kit',
                resourceType: 'equipment',
                category: 'camera',
                description: 'Professional DSLR camera with multiple lenses, tripod, and lighting equipment.',
                location: 'Media Center',
                amenities: JSON.stringify(['camera', 'lenses', 'tripod', 'lights']),
                requiresApproval: true,
                imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800',
            }
        }),
    ])
    console.log('✅ Created resources')

    // Create some event registrations
    await Promise.all([
        prisma.eventRegistration.upsert({
            where: { eventId_userId: { eventId: events[0].id, userId: participants[0].id } },
            update: {},
            create: { eventId: events[0].id, userId: participants[0].id, status: 'registered' }
        }),
        prisma.eventRegistration.upsert({
            where: { eventId_userId: { eventId: events[0].id, userId: participants[1].id } },
            update: {},
            create: { eventId: events[0].id, userId: participants[1].id, status: 'registered' }
        }),
        prisma.eventRegistration.upsert({
            where: { eventId_userId: { eventId: events[1].id, userId: participants[0].id } },
            update: {},
            create: { eventId: events[1].id, userId: participants[0].id, status: 'registered' }
        }),
    ])
    console.log('✅ Created event registrations')

    // Create sample notifications
    await prisma.notification.createMany({
        data: [
            {
                userId: organizers[0].id,
                title: 'Event Approved',
                message: 'Your event "Campus Hackathon 2024" has been approved!',
                notificationType: 'event_approval',
                relatedEntityType: 'event',
                relatedEntityId: events[0].id,
                actionUrl: `/events/${events[0].id}`,
            },
            {
                userId: participants[0].id,
                title: 'Event Reminder',
                message: 'Web Development Workshop starts tomorrow!',
                notificationType: 'event_reminder',
                relatedEntityType: 'event',
                relatedEntityId: events[1].id,
                actionUrl: `/events/${events[1].id}`,
            },
        ],
        skipDuplicates: true,
    })
    console.log('✅ Created notifications')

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
