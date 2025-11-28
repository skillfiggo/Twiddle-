import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import { Calendar, MapPin, Filter, Search } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../contexts/AuthContext'

const Events = () => {
    const { user } = useAuth()
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [showFilters, setShowFilters] = useState(false)
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [filters, setFilters] = useState({
        category: 'all',
        priceRange: 'all'
    })
    const [eventForm, setEventForm] = useState({
        title: '',
        description: '',
        date: '',
        location: '',
        category: '',
        price: 0,
        expected_attendees: '',
        image_url: ''
    })

    // Fetch events from Supabase
    useEffect(() => {
        const fetchEvents = async () => {
            try {
                setLoading(true)
                const { data, error } = await supabase
                    .from('events')
                    .select('*')
                    .order('date', { ascending: true })

                if (error) throw error

                setEvents(data || [])
            } catch (error) {
                console.error('Error fetching events:', error)
                setError(error.message)
            } finally {
                setLoading(false)
            }
        }

        fetchEvents()
    }, [])

    // Close filter dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showFilters && !event.target.closest('.filter-dropdown')) {
                setShowFilters(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [showFilters])

    // Format date for display
    const formatDate = (dateString) => {
        const date = new Date(dateString)
        const now = new Date()
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        const eventDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

        const diffTime = eventDate - today
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })

        if (diffDays === 0) return `Today, ${timeStr}`
        if (diffDays === 1) return `Tomorrow, ${timeStr}`
        if (diffDays < 7) return `${date.toLocaleDateString('en-US', { weekday: 'short' })}, ${timeStr}`
        return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${timeStr}`
    }

    // Get unique categories from events
    const categories = ['all', ...new Set(events.map(e => e.category).filter(Boolean))]

    // Filter events based on search query and filters
    const filteredEvents = events.filter(event => {
        // Search filter
        const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            event.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            event.category?.toLowerCase().includes(searchQuery.toLowerCase())

        // Category filter
        const matchesCategory = filters.category === 'all' || event.category === filters.category

        // Price filter
        let matchesPrice = true
        if (filters.priceRange === 'free') {
            matchesPrice = event.price === 0
        } else if (filters.priceRange === 'paid') {
            matchesPrice = event.price > 0
        }

        return matchesSearch && matchesCategory && matchesPrice
    })

    // Handle form input changes
    const handleFormChange = (e) => {
        const { name, value } = e.target
        setEventForm(prev => ({ ...prev, [name]: value }))
    }

    // Handle event creation
    const handleCreateEvent = async () => {
        // Validate required fields
        if (!eventForm.title || !eventForm.date || !eventForm.location) {
            alert('Please fill in all required fields (Title, Date, Location)')
            return
        }

        try {
            const { data, error } = await supabase
                .from('events')
                .insert([{
                    title: eventForm.title,
                    description: eventForm.description,
                    date: eventForm.date,
                    location: eventForm.location,
                    category: eventForm.category,
                    price: parseFloat(eventForm.price) || 0,
                    expected_attendees: eventForm.expected_attendees ? parseInt(eventForm.expected_attendees) : null,
                    image_url: eventForm.image_url || null,
                    created_by: user?.id
                }])
                .select()

            if (error) throw error

            // Add new event to the list
            if (data && data.length > 0) {
                setEvents([data[0], ...events])
                // Reset form and close modal
                setEventForm({
                    title: '',
                    description: '',
                    date: '',
                    location: '',
                    category: '',
                    price: 0,
                    expected_attendees: '',
                    image_url: ''
                })
                setShowCreateModal(false)
                alert('Event created successfully!')
            }
        } catch (error) {
            console.error('Error creating event:', error)
            alert('Failed to create event. Please try again.')
        }
    }

    return (
        <>
            <Navbar />
            <div className="container" style={{ paddingTop: '100px', paddingBottom: '80px', maxWidth: '1200px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--color-text)', marginBottom: '0.5rem' }}>Discover Events</h1>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>Find the best things to do in your city</p>
                    </div>
                    <Button variant="primary" onClick={() => setShowCreateModal(true)} style={{ padding: '12px 24px', borderRadius: '8px' }}>
                        Create Event
                    </Button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '2rem', gap: '1rem' }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={20} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Search events..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                padding: '12px 12px 12px 45px',
                                borderRadius: '50px',
                                border: '1px solid var(--color-border)',
                                background: '#f3f4f6',
                                width: '300px',
                                fontSize: '1rem',
                                outline: 'none'
                            }}
                        />
                    </div>
                    <div className="filter-dropdown" style={{ position: 'relative' }}>
                        <Button
                            variant="secondary"
                            onClick={() => setShowFilters(!showFilters)}
                            style={{ borderRadius: '50px', padding: '12px 24px' }}
                        >
                            <Filter size={18} /> Filter
                        </Button>

                        {showFilters && (
                            <div style={{
                                position: 'absolute',
                                top: '60px',
                                right: '0',
                                background: 'var(--color-card-bg)',
                                borderRadius: '16px',
                                boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                                border: '1px solid var(--color-border)',
                                padding: '20px',
                                minWidth: '250px',
                                zIndex: 100
                            }}>
                                <h4 style={{ marginBottom: '16px', fontWeight: '600', color: 'var(--color-text)' }}>Filters</h4>

                                {/* Category Filter */}
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: 'var(--color-text)' }}>
                                        Category
                                    </label>
                                    <select
                                        value={filters.category}
                                        onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            borderRadius: '8px',
                                            border: '1px solid var(--color-border)',
                                            background: 'var(--color-input-bg)',
                                            color: 'var(--color-text)',
                                            fontSize: '1rem',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {categories.map(cat => (
                                            <option key={cat} value={cat}>
                                                {cat === 'all' ? 'All Categories' : cat}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Price Filter */}
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: 'var(--color-text)' }}>
                                        Price
                                    </label>
                                    <select
                                        value={filters.priceRange}
                                        onChange={(e) => setFilters({ ...filters, priceRange: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            borderRadius: '8px',
                                            border: '1px solid var(--color-border)',
                                            background: 'var(--color-input-bg)',
                                            color: 'var(--color-text)',
                                            fontSize: '1rem',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <option value="all">All Prices</option>
                                        <option value="free">Free Only</option>
                                        <option value="paid">Paid Only</option>
                                    </select>
                                </div>

                                {/* Clear Filters Button */}
                                <Button
                                    variant="secondary"
                                    onClick={() => {
                                        setFilters({ category: 'all', priceRange: 'all' })
                                        setShowFilters(false)
                                    }}
                                    style={{ width: '100%', marginTop: '8px' }}
                                >
                                    Clear Filters
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <p style={{ fontSize: '1.2rem', color: 'var(--color-text-muted)' }}>Loading events...</p>
                </div>
            ) : error ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <p style={{ fontSize: '1.2rem', color: '#dc2626', marginBottom: '10px' }}>Error loading events</p>
                    <p style={{ color: 'var(--color-text-muted)' }}>{error}</p>
                </div>
            ) : filteredEvents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <p style={{ fontSize: '1.2rem', color: 'var(--color-text-muted)', marginBottom: '10px' }}>
                        {searchQuery ? 'No events found matching your search' : 'No events available yet'}
                    </p>
                    <p style={{ color: 'var(--color-text-muted)' }}>
                        {!searchQuery && 'Check back later for upcoming events!'}
                    </p>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '2rem'
                }}>
                    {filteredEvents.map(event => (
                        <div key={event.id} style={{
                            background: 'var(--color-card-bg)',
                            borderRadius: '20px',
                            overflow: 'hidden',
                            border: '1px solid var(--color-border)',
                            boxShadow: 'var(--shadow-card)',
                            transition: 'transform 0.3s ease',
                            cursor: 'pointer'
                        }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div style={{ height: '200px', position: 'relative' }}>
                                <img
                                    src={event.image_url || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'}
                                    alt={event.title}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                {event.category && (
                                    <span style={{
                                        position: 'absolute',
                                        top: '15px',
                                        right: '15px',
                                        background: 'rgba(255, 255, 255, 0.9)',
                                        padding: '6px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.8rem',
                                        fontWeight: '600',
                                        color: 'var(--color-primary)'
                                    }}>
                                        {event.category}
                                    </span>
                                )}
                            </div>
                            <div style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--color-text)', lineHeight: 1.3 }}>{event.title}</h3>
                                    <span style={{
                                        background: event.price === 0 ? '#def7ec' : '#fff5f5',
                                        color: event.price === 0 ? '#03543f' : '#c53030',
                                        padding: '4px 10px',
                                        borderRadius: '8px',
                                        fontSize: '0.9rem',
                                        fontWeight: '700',
                                        whiteSpace: 'nowrap',
                                        marginLeft: '10px'
                                    }}>
                                        {event.price === 0 ? 'Free' : `$${event.price}`}
                                    </span>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                                        <Calendar size={16} color="var(--color-primary)" />
                                        {formatDate(event.date)}
                                    </div>
                                    {event.location && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                                            <MapPin size={16} color="var(--color-primary)" />
                                            {event.location}
                                        </div>
                                    )}
                                </div>

                                <Button variant="primary" style={{ width: '100%' }}>
                                    Get Tickets
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Event Modal */}
            {showCreateModal && (
                <div onClick={() => setShowCreateModal(false)} style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '20px'
                }}>
                    <div onClick={(e) => e.stopPropagation()} style={{
                        background: 'var(--color-card-bg)',
                        borderRadius: '16px',
                        padding: '32px',
                        maxWidth: '600px',
                        width: '100%',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
                    }}>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: '24px', color: 'var(--color-text)' }}>
                            Create New Event
                        </h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.95rem' }}>
                                    Title <span style={{ color: '#dc2626' }}>*</span>
                                </label>
                                <input type="text" name="title" value={eventForm.title} onChange={handleFormChange} placeholder="Enter event title" style={{
                                    width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)',
                                    background: 'var(--color-input-bg)', color: 'var(--color-text)', fontSize: '1rem'
                                }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.95rem' }}>Description</label>
                                <textarea name="description" value={eventForm.description} onChange={handleFormChange} placeholder="Describe your event" rows={4} style={{
                                    width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)',
                                    background: 'var(--color-input-bg)', color: 'var(--color-text)', fontSize: '1rem', resize: 'vertical', fontFamily: 'inherit'
                                }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.95rem' }}>
                                    Date & Time <span style={{ color: '#dc2626' }}>*</span>
                                </label>
                                <input type="datetime-local" name="date" value={eventForm.date} onChange={handleFormChange} style={{
                                    width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)',
                                    background: 'var(--color-input-bg)', color: 'var(--color-text)', fontSize: '1rem'
                                }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.95rem' }}>
                                    Location <span style={{ color: '#dc2626' }}>*</span>
                                </label>
                                <input type="text" name="location" value={eventForm.location} onChange={handleFormChange} placeholder="Event location" style={{
                                    width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)',
                                    background: 'var(--color-input-bg)', color: 'var(--color-text)', fontSize: '1rem'
                                }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.95rem' }}>Category</label>
                                <input type="text" name="category" value={eventForm.category} onChange={handleFormChange} placeholder="e.g., Music, Sports, Workshop" style={{
                                    width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)',
                                    background: 'var(--color-input-bg)', color: 'var(--color-text)', fontSize: '1rem'
                                }} />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.95rem' }}>Price ($)</label>
                                    <input type="number" name="price" value={eventForm.price} onChange={handleFormChange} min="0" step="0.01" placeholder="0" style={{
                                        width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)',
                                        background: 'var(--color-input-bg)', color: 'var(--color-text)', fontSize: '1rem'
                                    }} />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.95rem' }}>Expected Attendees</label>
                                    <input type="number" name="expected_attendees" value={eventForm.expected_attendees} onChange={handleFormChange} min="0" placeholder="Optional" style={{
                                        width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)',
                                        background: 'var(--color-input-bg)', color: 'var(--color-text)', fontSize: '1rem'
                                    }} />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.95rem' }}>Image URL</label>
                                <input type="url" name="image_url" value={eventForm.image_url} onChange={handleFormChange} placeholder="https://example.com/image.jpg" style={{
                                    width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)',
                                    background: 'var(--color-input-bg)', color: 'var(--color-text)', fontSize: '1rem'
                                }} />
                            </div>

                            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                                <Button variant="primary" onClick={handleCreateEvent} style={{ flex: 1, padding: '14px' }}>
                                    Create Event
                                </Button>
                                <Button variant="secondary" onClick={() => {
                                    setShowCreateModal(false)
                                    setEventForm({ title: '', description: '', date: '', location: '', category: '', price: 0, expected_attendees: '', image_url: '' })
                                }} style={{ flex: 1, padding: '14px' }}>
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        \u003c/div\u003e
        </>
    )
}

export default Events

