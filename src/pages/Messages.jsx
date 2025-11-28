import React, { useState } from 'react'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import { Search, Send, Phone, Video, MoreVertical, Image, Smile, Paperclip, ArrowLeft } from 'lucide-react'

const mockConversations = [
    {
        id: 1,
        user: 'Sarah',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80',
        lastMessage: 'Hey! Are we still on for tonight?',
        time: '10:30 AM',
        unread: 2,
        online: true
    },
    {
        id: 2,
        user: 'Mike',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80',
        lastMessage: 'I sent you the files.',
        time: 'Yesterday',
        unread: 0,
        online: true
    },
    {
        id: 3,
        user: 'Jessica',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80',
        lastMessage: 'Thanks!',
        time: 'Yesterday',
        unread: 0,
        online: false
    },
    {
        id: 4,
        user: 'David',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80',
        lastMessage: 'See you later.',
        time: '2 days ago',
        unread: 0,
        online: true
    }
]

const mockMessages = [
    { id: 1, sender: 'Sarah', text: 'Hey! Are we still on for tonight?', time: '10:30 AM', isMe: false },
    { id: 2, sender: 'Me', text: 'Yes, absolutely! Can\'t wait.', time: '10:32 AM', isMe: true },
    { id: 3, sender: 'Sarah', text: 'Great! Meet you at 8?', time: '10:33 AM', isMe: false },
]

const Messages = () => {
    const [selectedConversation, setSelectedConversation] = useState(mockConversations[0])
    const [messageInput, setMessageInput] = useState('')
    const [messages, setMessages] = useState(mockMessages)
    const [showChatOnMobile, setShowChatOnMobile] = useState(false)

    const handleSendMessage = () => {
        if (!messageInput.trim()) return
        const newMessage = {
            id: Date.now(),
            sender: 'Me',
            text: messageInput,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isMe: true
        }
        setMessages([...messages, newMessage])
        setMessageInput('')
    }

    const handleConversationClick = (conv) => {
        setSelectedConversation(conv)
        setShowChatOnMobile(true)
    }

    return (
        <>
            <style>{`
                .messages-container {
                    padding-top: 100px;
                    padding-bottom: 20px;
                    max-width: 1200px;
                    margin: 0 auto;
                    height: calc(100vh - 20px);
                    display: flex;
                    gap: 20px;
                }

                .messages-list {
                    width: 350px;
                    background: var(--color-card-bg);
                    border-radius: 20px;
                    border: 1px solid var(--color-border);
                    box-shadow: var(--shadow-card);
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }

                .messages-chat {
                    flex: 1;
                    background: var(--color-card-bg);
                    border-radius: 20px;
                    border: 1px solid var(--color-border);
                    box-shadow: var(--shadow-card);
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }

                .mobile-back-btn {
                    display: none;
                }

                @media (max-width: 768px) {
                    .messages-container {
                        padding: 90px 10px 10px;
                        gap: 0;
                    }

                    .messages-list {
                        width: 100%;
                        display: ${showChatOnMobile ? 'none' : 'flex'};
                    }

                    .messages-chat {
                        display: ${showChatOnMobile ? 'flex' : 'none'};
                        width: 100%;
                    }

                    .mobile-back-btn {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        background: transparent;
                        border: none;
                        cursor: pointer;
                        padding: 8px;
                        color: var(--color-text);
                        font-size: 0.9rem;
                        font-weight: 600;
                    }
                }
            `}</style>
            <Navbar />
            <div className="messages-container">
                {/* Conversation List */}
                <div className="messages-list">
                    <div style={{ padding: '20px', borderBottom: '1px solid var(--color-border)' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem' }}>Messages</h2>
                        <div style={{ position: 'relative' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                            <input
                                type="text"
                                placeholder="Search messages..."
                                style={{
                                    width: '100%',
                                    padding: '10px 10px 10px 40px',
                                    borderRadius: '10px',
                                    border: '1px solid var(--color-border)',
                                    background: '#f3f4f6',
                                    color: 'var(--color-text)'
                                }}
                            />
                        </div>
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto' }}>
                        {mockConversations.map(conv => (
                            <div
                                key={conv.id}
                                onClick={() => handleConversationClick(conv)}
                                style={{
                                    padding: '15px 20px',
                                    display: 'flex',
                                    gap: '15px',
                                    cursor: 'pointer',
                                    background: selectedConversation.id === conv.id ? 'rgba(255, 107, 53, 0.05)' : 'transparent',
                                    borderLeft: selectedConversation.id === conv.id ? '4px solid var(--color-primary)' : '4px solid transparent',
                                    transition: 'background 0.2s'
                                }}
                            >
                                <div style={{ position: 'relative' }}>
                                    <img src={conv.avatar} alt={conv.user} style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} />
                                    {conv.online && (
                                        <div style={{
                                            position: 'absolute',
                                            bottom: '2px',
                                            right: '2px',
                                            width: '12px',
                                            height: '12px',
                                            background: '#48bb78',
                                            borderRadius: '50%',
                                            border: '2px solid var(--color-card-bg)'
                                        }} />
                                    )}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                        <h4 style={{ fontWeight: '600', fontSize: '1rem' }}>{conv.user}</h4>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{conv.time}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <p style={{
                                            fontSize: '0.9rem',
                                            color: conv.unread > 0 ? 'var(--color-text)' : 'var(--color-text-muted)',
                                            fontWeight: conv.unread > 0 ? '600' : '400',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}>
                                            {conv.lastMessage}
                                        </p>
                                        {conv.unread > 0 && (
                                            <span style={{
                                                background: 'var(--color-primary)',
                                                color: 'white',
                                                fontSize: '0.75rem',
                                                fontWeight: '700',
                                                minWidth: '20px',
                                                height: '20px',
                                                borderRadius: '10px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                padding: '0 6px'
                                            }}>
                                                {conv.unread}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Chat Window */}
                <div className="messages-chat">
                    {/* Chat Header */}
                    <div style={{
                        padding: '15px 20px',
                        borderBottom: '1px solid var(--color-border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'var(--color-navbar-bg)',
                        backdropFilter: 'blur(10px)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <button
                                onClick={() => setShowChatOnMobile(false)}
                                className="mobile-back-btn"
                            >
                                <ArrowLeft size={20} />
                            </button>
                            <div style={{ position: 'relative' }}>
                                <img src={selectedConversation.avatar} alt={selectedConversation.user} style={{ width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover' }} />
                                {selectedConversation.online && (
                                    <div style={{
                                        position: 'absolute',
                                        bottom: '2px',
                                        right: '2px',
                                        width: '10px',
                                        height: '10px',
                                        background: '#48bb78',
                                        borderRadius: '50%',
                                        border: '2px solid var(--color-card-bg)'
                                    }} />
                                )}
                            </div>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>{selectedConversation.user}</h3>
                                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{selectedConversation.online ? 'Online' : 'Offline'}</span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button style={{ padding: '10px', borderRadius: '50%', border: 'none', background: 'var(--color-input-bg)', cursor: 'pointer', color: 'var(--color-text)' }}>
                                <Phone size={20} />
                            </button>
                            <button style={{ padding: '10px', borderRadius: '50%', border: 'none', background: 'var(--color-input-bg)', cursor: 'pointer', color: 'var(--color-text)' }}>
                                <Video size={20} />
                            </button>
                            <button style={{ padding: '10px', borderRadius: '50%', border: 'none', background: 'var(--color-input-bg)', cursor: 'pointer', color: 'var(--color-text)' }}>
                                <MoreVertical size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div style={{
                        flex: 1,
                        padding: '20px',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '15px',
                        background: 'var(--color-bg)'
                    }}>
                        {messages.map(msg => (
                            <div key={msg.id} style={{
                                display: 'flex',
                                justifyContent: msg.isMe ? 'flex-end' : 'flex-start',
                                alignItems: 'flex-end',
                                gap: '10px'
                            }}>
                                {!msg.isMe && (
                                    <img src={selectedConversation.avatar} alt={msg.sender} style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
                                )}
                                <div style={{
                                    maxWidth: '70%',
                                    padding: '12px 16px',
                                    borderRadius: '18px',
                                    borderBottomRightRadius: msg.isMe ? '4px' : '18px',
                                    borderBottomLeftRadius: !msg.isMe ? '4px' : '18px',
                                    background: msg.isMe ? 'var(--color-primary)' : 'var(--color-card-bg)',
                                    color: msg.isMe ? 'white' : 'var(--color-text)',
                                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                }}>
                                    <p style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>{msg.text}</p>
                                    <span style={{
                                        fontSize: '0.7rem',
                                        color: msg.isMe ? 'rgba(255,255,255,0.8)' : 'var(--color-text-muted)',
                                        display: 'block',
                                        textAlign: 'right',
                                        marginTop: '4px'
                                    }}>{msg.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Input Area */}
                    <div style={{
                        padding: '20px',
                        background: 'var(--color-card-bg)',
                        borderTop: '1px solid var(--color-border)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>
                        <button style={{ padding: '10px', borderRadius: '50%', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--color-text-muted)' }} className="desktop-only">
                            <Paperclip size={20} />
                        </button>
                        <div style={{
                            flex: 1,
                            position: 'relative',
                            display: 'flex',
                            alignItems: 'center'
                        }}>
                            <input
                                type="text"
                                placeholder="Type a message..."
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                style={{
                                    width: '100%',
                                    padding: '12px 40px 12px 15px',
                                    borderRadius: '25px',
                                    border: '1px solid var(--color-border)',
                                    background: 'var(--color-input-bg)',
                                    fontSize: '0.95rem',
                                    outline: 'none'
                                }}
                            />
                            <button style={{
                                position: 'absolute',
                                right: '10px',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                color: 'var(--color-text-muted)'
                            }} className="desktop-only">
                                <Smile size={20} />
                            </button>
                        </div>
                        <Button onClick={handleSendMessage} style={{ borderRadius: '50%', width: '45px', height: '45px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Send size={20} style={{ marginLeft: '2px' }} />
                        </Button>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Messages
