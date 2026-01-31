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

        const { searchParams } = new URL(request.url)
        const search = searchParams.get('search')

        if (!search || search.length < 2) {
            return NextResponse.json({ users: [] })
        }

        const users = await prisma.user.findMany({
            where: {
                AND: [
                    {
                        OR: [
                            { firstName: { contains: search } },
                            { lastName: { contains: search } },
                            { email: { contains: search } },
                        ]
                    },
                    { id: { not: payload.userId } }, // Exclude self
                    { isActive: true }
                ]
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                profilePictureUrl: true,
                role: true,
            },
            take: 10,
        })

        return NextResponse.json({ users })

    } catch (error) {
        console.error('Search users error:', error)
        return NextResponse.json(
            { error: 'Failed to search users' },
            { status: 500 }
        )
    }
}
