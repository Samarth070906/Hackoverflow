import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// GET all conversations for current user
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

        const conversations = await prisma.conversation.findMany({
            where: {
                participants: {
                    some: {
                        userId: payload.userId
                    }
                }
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                profilePictureUrl: true,
                            }
                        }
                    }
                },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                }
            },
            orderBy: { updatedAt: 'desc' }
        })

        // Transform data to be more frontend-friendly
        const formattedConversations = conversations.map(conv => {
            const otherParticipants = conv.participants
                .filter(p => p.userId !== payload.userId)
                .map(p => p.user)

            const lastMessage = conv.messages[0]

            return {
                id: conv.id,
                name: conv.name || otherParticipants.map(u => `${u.firstName} ${u.lastName}`).join(', '),
                participants: otherParticipants,
                lastMessage: lastMessage ? {
                    content: lastMessage.content,
                    createdAt: lastMessage.createdAt,
                    senderId: lastMessage.senderId,
                } : null,
                updatedAt: conv.updatedAt,
                isGroup: conv.isGroup,
            }
        })

        return NextResponse.json({ conversations: formattedConversations })

    } catch (error) {
        console.error('Get conversations error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch messages' },
            { status: 500 }
        )
    }
}

// POST start a new conversation
export async function POST(request: NextRequest) {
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

        const body = await request.json()
        const { participantIds, initialMessage } = body

        if (!participantIds || !Array.isArray(participantIds) || participantIds.length === 0) {
            return NextResponse.json({ error: 'Participants are required' }, { status: 400 })
        }

        // Check if conversation already exists (for 1-on-1)
        if (participantIds.length === 1) {
            const otherUserId = participantIds[0]
            const existingConv = await prisma.conversation.findFirst({
                where: {
                    isGroup: false,
                    AND: [
                        { participants: { some: { userId: payload.userId } } },
                        { participants: { some: { userId: otherUserId } } }
                    ]
                }
            })

            if (existingConv) {
                // If there's an initial message, add it
                if (initialMessage) {
                    await prisma.message.create({
                        data: {
                            conversationId: existingConv.id,
                            senderId: payload.userId,
                            content: initialMessage,
                        }
                    })

                    await prisma.conversation.update({
                        where: { id: existingConv.id },
                        data: { updatedAt: new Date() }
                    })
                }

                return NextResponse.json({ conversationId: existingConv.id })
            }
        }

        // Create new conversation
        const conversation = await prisma.conversation.create({
            data: {
                isGroup: participantIds.length > 1,
                participants: {
                    create: [
                        { userId: payload.userId },
                        ...participantIds.map((id: string) => ({ userId: id }))
                    ]
                },
                messages: initialMessage ? {
                    create: {
                        senderId: payload.userId,
                        content: initialMessage,
                    }
                } : undefined
            }
        })

        return NextResponse.json({ conversationId: conversation.id }, { status: 201 })

    } catch (error) {
        console.error('Create conversation error:', error)
        return NextResponse.json(
            { error: 'Failed to create conversation' },
            { status: 500 }
        )
    }
}
