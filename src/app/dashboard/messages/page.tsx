'use client'

import { useState, useEffect, useRef } from 'react'
import {
    MessageSquare,
    Search,
    Plus,
    Send,
    MoreVertical,
    User,
    Phone,
    Video,
    Info,
} from 'lucide-react'
import { format } from 'date-fns'

interface Conversation {
    id: string
    name: string
    participants: Array<{
        id: string
        firstName: string
        lastName: string
        profilePictureUrl?: string
    }>
    lastMessage: {
        content: string
        createdAt: string
        senderId: string
    } | null
    updatedAt: string
    isGroup: boolean
}

interface Message {
    id: string
    content: string
    senderId: string
    createdAt: string
    sender: {
        id: string
        firstName: string
        lastName: string
        profilePictureUrl?: string
    }
}

interface UserResult {
    id: string
    firstName: string
    lastName: string
    email: string
    profilePictureUrl?: string
}

export default function MessagesPage() {
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [selectedConv, setSelectedConv] = useState<Conversation | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [searchQuery, setSearchQuery] = useState('')
    const [loading, setLoading] = useState(true)
    const [showNewChat, setShowNewChat] = useState(false)
    const [userSearch, setUserSearch] = useState('')
    const [userResults, setUserResults] = useState<UserResult[]>([])
    const [currentUser, setCurrentUser] = useState<any>(null)

    const messagesEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const fetchUser = async () => {
            const token = localStorage.getItem('token')
            if (token) {
                const res = await fetch('/api/auth/me', {
                    headers: { Authorization: `Bearer ${token}` }
                })
                const data = await res.json()
                setCurrentUser(data.user)
            }
        }
        fetchUser()
    }, [])

    useEffect(() => {
        fetchConversations()
        const interval = setInterval(fetchConversations, 10000) // Poll every 10s
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        if (selectedConv) {
            fetchMessages(selectedConv.id)
            const interval = setInterval(() => fetchMessages(selectedConv.id), 3000) // Poll messages every 3s
            return () => clearInterval(interval)
        }
    }, [selectedConv])

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    useEffect(() => {
        const searchUsers = async () => {
            if (userSearch.length < 2) {
                setUserResults([])
                return
            }

            const token = localStorage.getItem('token')
            try {
                const res = await fetch(`/api/users?search=${userSearch}`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
                const data = await res.json()
                setUserResults(data.users || [])
            } catch (err) {
                console.error(err)
            }
        }

        const timeout = setTimeout(searchUsers, 500)
        return () => clearTimeout(timeout)
    }, [userSearch])

    const fetchConversations = async () => {
        const token = localStorage.getItem('token')
        if (!token) return

        try {
            const res = await fetch('/api/messages', {
                headers: { Authorization: `Bearer ${token}` }
            })
            const data = await res.json()
            setConversations(data.conversations || [])
            setLoading(false)
        } catch (err) {
            console.error(err)
        }
    }

    const fetchMessages = async (convId: string) => {
        const token = localStorage.getItem('token')
        if (!token) return

        try {
            const res = await fetch(`/api/messages/${convId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            const data = await res.json()

            // Only update if new messages
            setMessages(prev => {
                if (data.messages && data.messages.length !== prev.length) {
                    return data.messages
                }
                return prev
            })
        } catch (err) {
            console.error(err)
        }
    }

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newMessage.trim() || !selectedConv) return

        const token = localStorage.getItem('token')
        if (!token) return

        try {
            const content = newMessage
            setNewMessage('') // Optimistic clear

            await fetch(`/api/messages/${selectedConv.id}`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ content })
            })

            fetchMessages(selectedConv.id)
            fetchConversations() // Update last message listing
        } catch (err) {
            console.error(err)
        }
    }

    const startNewChat = async (userId: string) => {
        const token = localStorage.getItem('token')
        if (!token) return

        try {
            const res = await fetch('/api/messages', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ participantIds: [userId] })
            })

            const data = await res.json()

            if (data.conversationId) {
                setShowNewChat(false)
                setUserSearch('')
                await fetchConversations()

                // Find and select the new conversation
                // We need to fetch it or find it in the updated list
                // A simple way is to reload the page or force a check, 
                // but let's just wait for the poll or assume fetchConversations gets it
            }
        } catch (err) {
            console.error(err)
        }
    }

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    const filteredConversations = conversations.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="h-[calc(100vh-8rem)] flex gap-6 overflow-hidden">
            {/* Sidebar - Conversations List */}
            <div className="w-80 flex flex-col glass rounded-2xl overflow-hidden flex-shrink-0">
                <div className="p-4 border-b border-white/10 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-white">Messages</h2>
                        <button
                            onClick={() => setShowNewChat(true)}
                            className="p-2 bg-primary-500/20 text-primary-400 rounded-lg hover:bg-primary-500/30 transition-colors"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                        <input
                            type="text"
                            placeholder="Search chats..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-dark-800/50 border border-dark-600 rounded-xl text-sm text-white focus:outline-none focus:border-primary-500"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="p-4 space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex gap-3 animate-pulse">
                                    <div className="w-10 h-10 bg-dark-700 rounded-full" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-dark-700 rounded w-3/4" />
                                        <div className="h-3 bg-dark-700 rounded w-1/2" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filteredConversations.length > 0 ? (
                        filteredConversations.map(conv => (
                            <button
                                key={conv.id}
                                onClick={() => setSelectedConv(conv)}
                                className={`w-full flex items-start gap-3 p-4 hover:bg-dark-700/50 transition-colors text-left border-b border-white/5 ${selectedConv?.id === conv.id ? 'bg-primary-500/10 border-l-2 border-l-primary-500' : ''
                                    }`}
                            >
                                <div className="w-10 h-10 rounded-full bg-dark-600 overflow-hidden flex-shrink-0">
                                    {conv.participants[0]?.profilePictureUrl ? (
                                        <img src={conv.participants[0].profilePictureUrl} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <User className="w-5 h-5 text-dark-400" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <p className="font-medium text-white truncate">{conv.name}</p>
                                        {conv.lastMessage && (
                                            <span className="text-xs text-dark-500">
                                                {format(new Date(conv.lastMessage.createdAt), 'h:mm a')}
                                            </span>
                                        )}
                                    </div>
                                    {conv.lastMessage ? (
                                        <p className="text-sm text-dark-400 truncate">
                                            {conv.lastMessage.senderId === currentUser?.id ? 'You: ' : ''}
                                            {conv.lastMessage.content}
                                        </p>
                                    ) : (
                                        <p className="text-sm text-dark-500 italic">No messages yet</p>
                                    )}
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="p-8 text-center text-dark-400">
                            <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-50" />
                            <p>No conversations found</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col glass rounded-2xl overflow-hidden">
                {selectedConv ? (
                    <>
                        {/* Header */}
                        <div className="p-4 border-b border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-dark-600 overflow-hidden flex-shrink-0">
                                    {selectedConv.participants[0]?.profilePictureUrl ? (
                                        <img src={selectedConv.participants[0].profilePictureUrl} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <User className="w-5 h-5 text-dark-400" />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <h3 className="font-bold text-white">{selectedConv.name}</h3>
                                    <p className="text-xs text-green-400 flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                                        Online
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button className="p-2 hover:bg-dark-700/50 rounded-lg text-dark-400 hover:text-white transition-colors">
                                    <Phone className="w-5 h-5" />
                                </button>
                                <button className="p-2 hover:bg-dark-700/50 rounded-lg text-dark-400 hover:text-white transition-colors">
                                    <Video className="w-5 h-5" />
                                </button>
                                <button className="p-2 hover:bg-dark-700/50 rounded-lg text-dark-400 hover:text-white transition-colors">
                                    <Info className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((msg, index) => {
                                const isMe = msg.senderId === currentUser?.id
                                const showAvatar = !isMe && (index === 0 || messages[index - 1].senderId !== msg.senderId)

                                return (
                                    <div
                                        key={msg.id}
                                        className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}
                                    >
                                        {!isMe && (
                                            <div className="w-8 h-8 flex-shrink-0">
                                                {showAvatar && (
                                                    <div className="w-8 h-8 rounded-full bg-dark-600 overflow-hidden">
                                                        {msg.sender.profilePictureUrl ? (
                                                            <img src={msg.sender.profilePictureUrl} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-secondary-500/20">
                                                                <span className="text-xs font-medium text-secondary-400">
                                                                    {msg.sender.firstName[0]}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <div className={`max-w-[70%] space-y-1 ${isMe ? 'items-end' : 'items-start'}`}>
                                            <div className={`px-4 py-2 rounded-2xl break-words ${isMe
                                                    ? 'bg-primary-600 text-white rounded-tr-sm'
                                                    : 'bg-dark-700 text-dark-100 rounded-tl-sm'
                                                }`}>
                                                {msg.content}
                                            </div>
                                            <p className={`text-[10px] text-dark-500 ${isMe ? 'text-right' : 'text-left'}`}>
                                                {format(new Date(msg.createdAt), 'h:mm a')}
                                            </p>
                                        </div>
                                    </div>
                                )
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t border-white/10">
                            <form onSubmit={handleSendMessage} className="flex gap-2">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type a message..."
                                    className="flex-1 px-4 py-3 bg-dark-800/50 border border-dark-600 rounded-xl text-white focus:outline-none focus:border-primary-500 transition-colors"
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                    className="p-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-dark-400">
                        <div className="w-20 h-20 rounded-full bg-dark-800 flex items-center justify-center mb-4">
                            <MessageSquare className="w-10 h-10 opacity-50" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Your Messages</h3>
                        <p>Select a chat to start messaging</p>
                        <button
                            onClick={() => setShowNewChat(true)}
                            className="mt-6 btn-primary"
                        >
                            Start New Chat
                        </button>
                    </div>
                )}
            </div>

            {/* New Chat Modal */}
            {showNewChat && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowNewChat(false)} />
                    <div className="relative glass rounded-2xl w-full max-w-md p-6 animate-scale-in">
                        <h2 className="text-xl font-bold text-white mb-4">New Message</h2>

                        <div className="relative mb-6">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                            <input
                                type="text"
                                placeholder="Search users..."
                                value={userSearch}
                                onChange={(e) => setUserSearch(e.target.value)}
                                autoFocus
                                className="w-full pl-9 pr-4 py-2 bg-dark-800/50 border border-dark-600 rounded-xl text-white focus:outline-none focus:border-primary-500"
                            />
                        </div>

                        <div className="h-64 overflow-y-auto space-y-2">
                            {userResults.length > 0 ? (
                                userResults.map(user => (
                                    <button
                                        key={user.id}
                                        onClick={() => startNewChat(user.id)}
                                        className="w-full flex items-center gap-3 p-3 hover:bg-dark-700/50 rounded-xl transition-colors text-left"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-dark-600 overflow-hidden flex-shrink-0">
                                            {user.profilePictureUrl ? (
                                                <img src={user.profilePictureUrl} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <User className="w-5 h-5 text-dark-400" />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-medium text-white">{user.firstName} {user.lastName}</p>
                                            <p className="text-sm text-dark-400">{user.email}</p>
                                        </div>
                                    </button>
                                ))
                            ) : userSearch.length > 1 ? (
                                <p className="text-center text-dark-400 py-4">No users found</p>
                            ) : (
                                <p className="text-center text-dark-400 py-4">Type to search users</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
