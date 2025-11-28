import React, { useState, useEffect } from 'react'
import { Calendar, MapPin, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

const EventWidget = () => {
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const { data, error } = await supabase
                    .from('events')
                    .select('*')
                    .gte('date', new Date().toISOString()) // Only future events
                    .order('date', { ascending: true })
                    .limit(3)

                if (error) throw error

                setEvents(data || [])
            } catch (error) {
                console.error('Error fetching events for widget:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchEvents()
    }, [])

    // Format date for display
    const formatDate = (dateString) => {
        const date = new Date(dateString)
        const now = new Date()
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        const eventDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

        const diffTime = eventDate - today
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })

        if (diffDays === 0) return `Tonight, ${timeStr}`
        if (diffDays === 1) return `Tomorrow, ${timeStr}`
        if (diffDays < 7) return `${date.toLocaleDateString('en-US', { weekday: 'short' })}, ${timeStr}`
        return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${timeStr}`
    }

    if (loading) {
        return (
            <div className="event-widget" style={{
                background: 'var(--color-card-bg)',
                backdropFilter: 'blur(10px)',
                borderRadius: '20px',
                padding: '20px',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-card)',
                height: 'fit-content'
            }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={20} color="var(--color-primary)" />
                    Happening Nearby
                </h3>
                <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '20px' }}>
                    Loading events...
                </div>
            </div>
        )
    }

    if (events.length === 0) {
        return (
            <div className="event-widget" style={{
                background: 'var(--color-card-bg)',
                backdropFilter: 'blur(10px)',
                borderRadius: '20px',
                padding: '20px',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-card)',
                height: 'fit-content'
            }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={20} color="var(--color-primary)" />
                    Happening Nearby
                </h3>
                <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '20px' }}>
                    No upcoming events found.
                </div>
                <Link to="/events" style={{ textDecoration: 'none' }}>
                    <button style={{
                        width: '100%',
                        marginTop: '1rem',
                        padding: '10px',
                        background: '#f3f4f6',
                        border: 'none',
                        borderRadius: '12px',
                        color: 'var(--color-text-muted)',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        transition: 'all 0.2s ease'
                    }}>
                        Check All Events <ExternalLink size={14} />
                    </button>
                </Link>
            </div>
        )
    }

    return (
        <div className="event-widget" style={{
            background: 'var(--color-card-bg)',
            backdropFilter: 'blur(10px)',
            borderRadius: '20px',
            padding: '20px',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            height: 'fit-content'
        }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={20} color="var(--color-primary)" />
                Happening Nearby
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {events.map(event => (
                    <div key={event.id} style={{
                        display: 'flex',
                        gap: '1rem',
                        cursor: 'pointer',
                        transition: 'transform 0.2s ease'
                    }}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'translateX(5px)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                    >
                        <img src={event.image_url || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80'} alt={event.title} style={{
                            width: '60px',
                            height: '60px',
                            borderRadius: '12px',
                            objectFit: 'cover'
                        }} />
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '0.25rem', lineHeight: '1.2' }}>{event.title}</h4>
                                <span style={{
                                    fontSize: '0.75rem',
                                    fontWeight: '700',
                                    padding: '2px 8px',
                                    borderRadius: '10px',
                                    background: event.price === 0 ? 'rgba(72, 187, 120, 0.1)' : 'rgba(255, 107, 53, 0.1)',
                                    color: event.price === 0 ? '#48bb78' : 'var(--color-primary)',
                                    whiteSpace: 'nowrap',
                                    marginLeft: '0.5rem'
                                }}>
                                    {event.price === 0 ? 'Free' : `$${event.price}`}
                                </span>
                            </div>
                            <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)', display: 'block', marginBottom: '0.25rem' }}>{formatDate(event.date)}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                                <MapPin size={12} />
                                {event.location}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <Link to="/events" style={{ textDecoration: 'none' }}>
                <button style={{
                    width: '100%',
                    marginTop: '1.5rem',
                    padding: '10px',
                    background: '#f3f4f6',
                    border: 'none',
                    borderRadius: '12px',
                    color: 'var(--color-text-muted)',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'all 0.2s ease'
                }}
                    onMouseOver={(e) => {
                        e.currentTarget.style.background = '#e5e7eb'
                        e.currentTarget.style.color = 'var(--color-text)'
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.background = '#f3f4f6'
                        e.currentTarget.style.color = 'var(--color-text-muted)'
                    }}
                >
                    View All Events <ExternalLink size={14} />
                </button>
            </Link>
        </div>
    )
}

export default EventWidget
