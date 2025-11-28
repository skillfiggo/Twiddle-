import React, { useState, useEffect } from 'react'
import { Users } from 'lucide-react'
import { getOnlineUsers } from '../services/api/presence'

const OnlineUsersWidget = () => {
    const [onlineUsers, setOnlineUsers] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchOnlineUsers = async () => {
            try {
                const users = await getOnlineUsers()
                setOnlineUsers(users)
            } catch (error) {
                console.error('Error fetching online users:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchOnlineUsers()

        // Refresh every 2 minutes
        const interval = setInterval(fetchOnlineUsers, 120000)

        return () => clearInterval(interval)
    }, [])

    return (
        <div style={{
            background: 'var(--color-card-bg)',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid var(--color-border)',
            marginBottom: '1.5rem'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <Users size={20} style={{ color: 'var(--color-primary)' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-text)' }}>
                    Online Now
                </h3>
                {onlineUsers.length > 0 && (
                    <span style={{
                        fontSize: '0.75rem',
                        background: '#10b981',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontWeight: '600'
                    }}>
                        {onlineUsers.length}
                    </span>
                )}
            </div>

            {loading ? (
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Loading...</p>
            ) : onlineUsers.length === 0 ? (
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>No users online</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {onlineUsers.map(user => (
                        <div key={user.id} style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '8px',
                            borderRadius: '12px',
                            transition: 'background 0.2s',
                            cursor: 'pointer'
                        }}
                            onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-hover-bg)'}
                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                            <div style={{ position: 'relative' }}>
                                <img
                                    src={user.avatar_url || 'https://via.placeholder.com/40'}
                                    alt={user.name}
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        objectFit: 'cover'
                                    }}
                                />
                                <span style={{
                                    position: 'absolute',
                                    bottom: '0',
                                    right: '0',
                                    width: '12px',
                                    height: '12px',
                                    backgroundColor: '#10b981',
                                    border: '2px solid white',
                                    borderRadius: '50%'
                                }}></span>
                            </div>
                            <div style={{ flex: 1 }}>
                                <p style={{
                                    fontSize: '0.95rem',
                                    fontWeight: '600',
                                    color: 'var(--color-text)',
                                    margin: 0
                                }}>
                                    {user.name || 'Anonymous'}
                                </p>
                                <p style={{
                                    fontSize: '0.75rem',
                                    color: '#10b981',
                                    margin: 0,
                                    marginTop: '2px'
                                }}>
                                    Active now
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default OnlineUsersWidget
