import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
    try {
        const authHeader = request.headers.get('authorization')

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const token = authHeader.split(' ')[1]
        const payload = verifyToken(token)

        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
        }

        const events = await prisma.event.findMany({
            where: {
                registrations: {
                    some: {
                        userId: payload.userId
                    }
                }
            },
            include: {
                eventClubs: {
                    include: {
                        club: {
                            select: {
                                name: true,
                                logoUrl: true,
                            }
                        }
                    }
                },
                _count: {
                    select: { registrations: true }
                }
            },
            orderBy: { startDate: 'asc' }
        })

        return NextResponse.json({ events })

    } catch (error) {
        console.error('Get my events error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch events' },
            { status: 500 }
        )
    }
}
