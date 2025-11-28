import React, { useState, useEffect } from 'react'
import { Bell } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../contexts/AuthContext'

const NotificationBell = () => {
    const { user } = useAuth()
    const [unreadCount, setUnreadCount] = useState(0)
    const [notifications, setNotifications] = useState([])
    const [showDropdown, setShowDropdown] = useState(false)

    useEffect(() => {
        if (!user) return

        fetchNotifications()

        // Subscribe to real-time notifications
        const subscription = supabase
            .channel('notifications')
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'notifications',
                filter: `user_id=eq.${user.id}`
            }, (payload) => {
                setNotifications(prev => [payload.new, ...prev])
                setUnreadCount(prev => prev + 1)
            })
            .subscribe()

        return () => {
            subscription.unsubscribe()
        }
    }, [user])

    const fetchNotifications = async () => {
        if (!user) return

        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(5)

        if (error) {
            console.error('Error fetching notifications:', error)
            return
        }

        setNotifications(data || [])
        setUnreadCount(data?.filter(n => !n.read).length || 0)
    }

    const markAsRead = async (notificationId) => {
        await supabase
            .from('notifications')
            .update({ read: true })
            .eq('id', notificationId)

        setNotifications(prev =>
            prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
        )
        setUnreadCount(prev => Math.max(0, prev - 1))
    }

    const handleNotificationClick = (notification) => {
        markAsRead(notification.id)
        if (notification.link) {
            window.location.href = notification.link
        }
        setShowDropdown(false)
    }

    return (
        <div style={{ position: 'relative' }}>
            <button
                onClick={() => setShowDropdown(!showDropdown)}
                style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '8px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    transition: 'background 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.05)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
            >
                <Bell size={22} color="var(--color-text)" />
                {unreadCount > 0 && (
                    <span style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        background: '#ef4444',
                        color: 'white',
                        borderRadius: '50%',
                        width: '18px',
                        height: '18px',
                        fontSize: '11px',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {showDropdown && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '8px',
                    background: 'var(--color-card-bg)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                    width: '360px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    zIndex: 1000
                }}>
                    <div style={{
                        padding: '16px',
                        borderBottom: '1px solid var(--color-border)',
                        fontWeight: '600',
                        fontSize: '1.1rem',
                        color: 'var(--color-text)'
                    }}>
                        Notifications
                    </div>

                    {notifications.length === 0 ? (
                        <div style={{
                            padding: '32px',
                            textAlign: 'center',
                            color: 'var(--color-text-muted)'
                        }}>
                            No notifications yet
                        </div>
                    ) : (
                        notifications.map(notif => (
                            <div
                                key={notif.id}
                                onClick={() => handleNotificationClick(notif)}
                                style={{
                                    padding: '16px',
                                    borderBottom: '1px solid var(--color-border)',
                                    cursor: 'pointer',
                                    background: notif.read ? 'transparent' : '#f0f9ff',
                                    transition: 'background 0.2s'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = '#f3f4f6'}
                                onMouseOut={(e) => e.currentTarget.style.background = notif.read ? 'transparent' : '#f0f9ff'}
                            >
                                <div style={{
                                    fontWeight: notif.read ? '400' : '600',
                                    marginBottom: '4px',
                                    color: 'var(--color-text)'
                                }}>
                                    {notif.title}
                                </div>
                                <div style={{
                                    fontSize: '0.9rem',
                                    color: 'var(--color-text-muted)'
                                }}>
                                    {notif.message}
                                </div>
                                <div style={{
                                    fontSize: '0.75rem',
                                    color: 'var(--color-text-muted)',
                                    marginTop: '8px'
                                }}>
                                    {new Date(notif.created_at).toLocaleDateString()}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    )
}

export default NotificationBell
