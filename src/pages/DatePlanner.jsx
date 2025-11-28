import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import { Calendar, Clock, Check, TreeDeciduous, Ticket, Gamepad2, Mountain, Landmark, Dices, Utensils, Mic, IceCream, BookOpen, Search, User, Filter } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const dateTypes = [
    { id: 'picnic', label: 'Picnic', icon: TreeDeciduous, color: '#48bb78' },
    { id: 'amusement_park', label: 'Amusement Park', icon: Ticket, color: '#ed8936' },
    { id: 'arcade', label: 'Arcade', icon: Gamepad2, color: '#9f7aea' },
    { id: 'rock_climbing', label: 'Rock Climbing', icon: Mountain, color: '#e53e3e' },
    { id: 'museum', label: 'Visit a Museum', icon: Landmark, color: '#38b2ac' },
    { id: 'board_games', label: 'Play Board Games', icon: Dices, color: '#ecc94b' },
    { id: 'dinner', label: 'Dinner Date', icon: Utensils, color: '#f56565' },
    { id: 'karaoke', label: 'Do Karaoke', icon: Mic, color: '#667eea' },
    { id: 'ice_cream', label: 'Get Ice Cream', icon: IceCream, color: '#f687b3' },
    { id: 'sunday_service', label: 'Attend Sunday Service', icon: BookOpen, color: '#4299e1' },
]

const mockUsers = [
    { id: 1, name: 'Elena', age: 24, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80', interests: ['Jazz', 'Art'] },
    { id: 2, name: 'Marcus', age: 28, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80', interests: ['Fitness', 'Music'] },
    { id: 3, name: 'Sophia', age: 26, avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80', interests: ['Foodie', 'Travel'] },
    { id: 4, name: 'David', age: 30, avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80', interests: ['Sports', 'Movies'] },
    { id: 5, name: 'Sarah', age: 25, avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80', interests: ['Reading', 'Coffee'] },
    { id: 6, name: 'Mike', age: 29, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80', interests: ['Gaming', 'Tech'] },
]

const DatePlanner = () => {
    const [step, setStep] = useState(1)
    const [selectedDateType, setSelectedDateType] = useState(null)
    const [selectedVenue, setSelectedVenue] = useState(null)
    const [date, setDate] = useState('')
    const [time, setTime] = useState('')
    const [selectedUser, setSelectedUser] = useState(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [venues, setVenues] = useState([])
    const [loadingVenues, setLoadingVenues] = useState(false)

    // Hierarchical Location Filters
    const [filterCountry, setFilterCountry] = useState('')
    const [filterState, setFilterState] = useState('')
    const [filterCity, setFilterCity] = useState('')
    const [filterType, setFilterType] = useState('')

    // Fetch verified venues
    useEffect(() => {
        const fetchVenues = async () => {
            try {
                setLoadingVenues(true)
                const { data, error } = await supabase
                    .from('venues')
                    .select('*')
                    .eq('verified', true)
                    .order('rating', { ascending: false })

                if (error) throw error

                if (data) {
                    // Transform data to ensure image exists
                    const transformedVenues = data.map(venue => ({
                        ...venue,
                        image: venue.image_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80'
                    }))
                    setVenues(transformedVenues)
                }
            } catch (error) {
                console.error('Error fetching venues:', error)
            } finally {
                setLoadingVenues(false)
            }
        }

        fetchVenues()
    }, [])

    const handleDateTypeSelect = (type) => {
        setSelectedDateType(type)
        setStep(2)
    }

    const handleVenueSelect = (venue) => {
        setSelectedVenue(venue)
        setStep(3)
    }

    const handleConfirm = () => {
        setStep(4)
    }

    const handleUserSelect = (user) => {
        setSelectedUser(user)
        setStep(5)
    }

    const filteredUsers = mockUsers.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    // Cascading Filter Logic
    const filteredVenues = venues.filter(venue => {
        const matchesCountry = filterCountry ? venue.country === filterCountry : true
        const matchesState = filterState ? venue.state === filterState : true
        const matchesCity = filterCity ? venue.city === filterCity : true
        const matchesType = filterType ? venue.type === filterType : true
        return matchesCountry && matchesState && matchesCity && matchesType
    })

    // Get unique values for cascading dropdowns
    const countries = [...new Set(venues.map(v => v.country).filter(Boolean))].sort()

    // States: filtered by selected country
    const states = [...new Set(
        venues
            .filter(v => !filterCountry || v.country === filterCountry)
            .map(v => v.state)
            .filter(Boolean)
    )].sort()

    // Cities: filtered by selected state
    const cities = [...new Set(
        venues
            .filter(v => (!filterCountry || v.country === filterCountry) && (!filterState || v.state === filterState))
            .map(v => v.city)
            .filter(Boolean)
    )].sort()

    const types = [...new Set(venues.map(v => v.type))].sort()

    // Reset child filters when parent changes
    const handleCountryChange = (value) => {
        setFilterCountry(value)
        setFilterState('')
        setFilterCity('')
    }

    const handleStateChange = (value) => {
        setFilterState(value)
        setFilterCity('')
    }

    return (
        <>
            <Navbar />
            <div className="container" style={{ paddingTop: '120px', paddingBottom: '80px' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '2rem', textAlign: 'center', fontWeight: '700', color: 'var(--color-text)' }}>Plan Your Perfect Date</h1>

                {/* Progress Steps */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4rem', gap: '2rem' }}>
                    {[1, 2, 3, 4, 5].map(s => (
                        <div key={s} style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: step >= s ? 'var(--color-primary)' : 'var(--color-border)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold',
                            color: step >= s ? 'white' : 'var(--color-text-muted)',
                            transition: 'all 0.3s ease'
                        }}>
                            {s}
                        </div>
                    ))}
                </div>

                {step === 1 && (
                    <div style={{ animation: 'fadeIn 0.5s ease', maxWidth: '1000px', margin: '0 auto' }}>
                        <h2 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '1.5rem', color: 'var(--color-text-muted)' }}>What kind of date are you feeling?</h2>
                        <div className="date-types-grid" style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                            gap: '1.5rem'
                        }}>
                            {dateTypes.map(type => (
                                <div key={type.id}
                                    onClick={() => handleDateTypeSelect(type)}
                                    style={{
                                        background: 'var(--color-card-bg)',
                                        borderRadius: '20px',
                                        padding: '2rem 1rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease',
                                        border: '1px solid var(--color-border)',
                                        boxShadow: 'var(--shadow-card)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: '1rem',
                                        textAlign: 'center'
                                    }}
                                    onMouseOver={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-4px)'
                                        e.currentTarget.style.boxShadow = '0 15px 30px rgba(0,0,0,0.1)'
                                        e.currentTarget.style.borderColor = type.color
                                    }}
                                    onMouseOut={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)'
                                        e.currentTarget.style.boxShadow = 'var(--shadow-card)'
                                        e.currentTarget.style.borderColor = 'var(--color-border)'
                                    }}
                                >
                                    <div style={{
                                        width: '60px',
                                        height: '60px',
                                        borderRadius: '50%',
                                        background: `${type.color}20`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: type.color
                                    }}>
                                        <type.icon size={30} />
                                    </div>
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--color-text)' }}>{type.label}</h3>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div style={{ animation: 'fadeIn 0.5s ease', maxWidth: '800px', margin: '0 auto' }}>
                        <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                            <span style={{
                                background: `${selectedDateType.color}20`,
                                color: selectedDateType.color,
                                padding: '8px 16px',
                                borderRadius: '20px',
                                fontWeight: '600',
                                fontSize: '0.9rem'
                            }}>
                                Selected: {selectedDateType.label}
                            </span>
                        </div>
                        <h2 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '1.5rem', color: 'var(--color-text-muted)' }}>Choose a Verified Venue</h2>

                        {/* Cascading Location Filters */}
                        <div style={{
                            display: 'flex',
                            gap: '1rem',
                            marginBottom: '2rem',
                            justifyContent: 'center',
                            flexWrap: 'wrap'
                        }}>
                            {/* Country Filter */}
                            <div style={{ position: 'relative' }}>
                                <select
                                    value={filterCountry}
                                    onChange={(e) => handleCountryChange(e.target.value)}
                                    style={{
                                        padding: '10px 15px 10px 40px',
                                        borderRadius: '12px',
                                        border: '1px solid var(--color-border)',
                                        background: 'var(--color-card-bg)',
                                        color: 'var(--color-text)',
                                        fontSize: '0.9rem',
                                        outline: 'none',
                                        cursor: 'pointer',
                                        minWidth: '150px'
                                    }}
                                >
                                    <option value="">All Countries</option>
                                    {countries.map(country => (
                                        <option key={country} value={country}>{country}</option>
                                    ))}
                                </select>
                                <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--color-text-muted)' }} />
                            </div>

                            {/* State Filter */}
                            <div style={{ position: 'relative' }}>
                                <select
                                    value={filterState}
                                    onChange={(e) => handleStateChange(e.target.value)}
                                    disabled={!filterCountry}
                                    style={{
                                        padding: '10px 15px 10px 40px',
                                        borderRadius: '12px',
                                        border: '1px solid var(--color-border)',
                                        background: 'var(--color-card-bg)',
                                        color: 'var(--color-text)',
                                        fontSize: '0.9rem',
                                        outline: 'none',
                                        cursor: filterCountry ? 'pointer' : 'not-allowed',
                                        minWidth: '150px',
                                        opacity: filterCountry ? 1 : 0.5
                                    }}
                                >
                                    <option value="">All States</option>
                                    {states.map(state => (
                                        <option key={state} value={state}>{state}</option>
                                    ))}
                                </select>
                                <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--color-text-muted)' }} />
                            </div>

                            {/* City Filter */}
                            <div style={{ position: 'relative' }}>
                                <select
                                    value={filterCity}
                                    onChange={(e) => setFilterCity(e.target.value)}
                                    disabled={!filterState}
                                    style={{
                                        padding: '10px 15px 10px 40px',
                                        borderRadius: '12px',
                                        border: '1px solid var(--color-border)',
                                        background: 'var(--color-card-bg)',
                                        color: 'var(--color-text)',
                                        fontSize: '0.9rem',
                                        outline: 'none',
                                        cursor: filterState ? 'pointer' : 'not-allowed',
                                        minWidth: '150px',
                                        opacity: filterState ? 1 : 0.5
                                    }}
                                >
                                    <option value="">All Cities</option>
                                    {cities.map(city => (
                                        <option key={city} value={city}>{city}</option>
                                    ))}
                                </select>
                                <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--color-text-muted)' }} />
                            </div>

                            {/* Type Filter */}                            <div style={{ position: 'relative' }}>
                                <select
                                    value={filterType}
                                    onChange={(e) => setFilterType(e.target.value)}
                                    style={{
                                        padding: '10px 15px 10px 40px',
                                        borderRadius: '12px',
                                        border: '1px solid var(--color-border)',
                                        background: 'var(--color-card-bg)',
                                        color: 'var(--color-text)',
                                        fontSize: '0.9rem',
                                        outline: 'none',
                                        cursor: 'pointer',
                                        minWidth: '150px'
                                    }}
                                >
                                    <option value="">All Types</option>
                                    {types.map(type => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                                <Filter size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--color-text-muted)' }} />
                            </div>
                        </div>

                        {loadingVenues ? (
                            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>Loading verified venues...</div>
                        ) : filteredVenues.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                                {venues.length === 0 ? 'No verified venues found.' : 'No venues match your filters.'}
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }} className="venue-list">
                                {filteredVenues.map(venue => (
                                    <div key={venue.id}
                                        onClick={() => handleVenueSelect(venue)}
                                        style={{
                                            background: 'var(--color-card-bg)',
                                            borderRadius: '20px',
                                            overflow: 'hidden',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                            border: '1px solid var(--color-border)',
                                            boxShadow: 'var(--shadow-card)',
                                            display: 'flex',
                                            alignItems: 'center'
                                        }}
                                        onMouseOver={(e) => {
                                            e.currentTarget.style.transform = 'translateY(-4px)'
                                            e.currentTarget.style.boxShadow = '0 15px 30px rgba(0,0,0,0.1)'
                                        }}
                                        onMouseOut={(e) => {
                                            e.currentTarget.style.transform = 'translateY(0)'
                                            e.currentTarget.style.boxShadow = 'var(--shadow-card)'
                                        }}
                                    >
                                        <div style={{ width: '200px', height: '150px', flexShrink: 0 }}>
                                            <img src={venue.image} alt={venue.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                        <div style={{ padding: '1.5rem', flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem' }}>
                                                <h3 style={{ fontSize: '1.25rem', color: 'var(--color-text)', margin: 0 }}>{venue.name}</h3>
                                                {venue.verified && (
                                                    <span style={{ background: '#def7ec', color: '#03543f', padding: '2px 8px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        <Check size={10} /> VERIFIED
                                                    </span>
                                                )}
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                                                <span>{venue.type} • {venue.location}</span>
                                                <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>★ {venue.rating}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
                            <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div style={{ maxWidth: '600px', margin: '0 auto', animation: 'fadeIn 0.5s ease' }}>
                        <h2 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '1.5rem', color: 'var(--color-text-muted)' }}>Set Time & Date</h2>
                        <div style={{ background: 'var(--color-card-bg)', padding: '3rem', borderRadius: '24px', boxShadow: 'var(--shadow-card)', border: '1px solid var(--color-border)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
                                <img src={selectedVenue.image} alt={selectedVenue.name} style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover' }} />
                                <div>
                                    <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--color-text)' }}>{selectedVenue.name}</h3>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <span style={{ color: 'var(--color-text-muted)' }}>{selectedVenue.type}</span>
                                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--color-text-muted)' }}></span>
                                        <span style={{ color: selectedDateType.color, fontWeight: '600', fontSize: '0.9rem' }}>{selectedDateType.label}</span>
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.8rem', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>DATE</label>
                                <div style={{ position: 'relative' }}>
                                    <Calendar size={20} style={{ position: 'absolute', left: '15px', top: '14px', color: 'var(--color-text-muted)' }} />
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '14px 14px 14px 45px',
                                            background: 'var(--color-input-bg)',
                                            border: '1px solid var(--color-border)',
                                            borderRadius: '12px',
                                            color: 'var(--color-text)',
                                            fontSize: '1rem',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: '2.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.8rem', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>TIME</label>
                                <div style={{ position: 'relative' }}>
                                    <Clock size={20} style={{ position: 'absolute', left: '15px', top: '14px', color: 'var(--color-text-muted)' }} />
                                    <input
                                        type="time"
                                        value={time}
                                        onChange={(e) => setTime(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '14px 14px 14px 45px',
                                            background: 'var(--color-input-bg)',
                                            border: '1px solid var(--color-border)',
                                            borderRadius: '12px',
                                            color: 'var(--color-text)',
                                            fontSize: '1rem',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <Button variant="secondary" onClick={() => setStep(2)} style={{ flex: 1, padding: '16px 24px' }}>Back</Button>
                                <Button variant="primary" onClick={handleConfirm} style={{ flex: 1, padding: '16px 24px' }} disabled={!date || !time}>Confirm Date</Button>
                            </div>
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div style={{ animation: 'fadeIn 0.5s ease', maxWidth: '700px', margin: '0 auto' }}>
                        <h2 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '1.5rem', color: 'var(--color-text-muted)' }}>Who would you like to invite?</h2>

                        <div style={{
                            background: 'var(--color-card-bg)',
                            borderRadius: '20px',
                            padding: '2rem',
                            border: '1px solid var(--color-border)',
                            boxShadow: 'var(--shadow-card)'
                        }}>
                            {/* Search Bar */}
                            <div style={{ position: 'relative', marginBottom: '2rem' }}>
                                <Search size={20} style={{ position: 'absolute', left: '15px', top: '14px', color: 'var(--color-text-muted)' }} />
                                <input
                                    type="text"
                                    placeholder="Search by name..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '14px 14px 14px 45px',
                                        background: 'var(--color-input-bg)',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: '12px',
                                        color: 'var(--color-text)',
                                        fontSize: '1rem',
                                        outline: 'none'
                                    }}
                                />
                            </div>

                            {/* User List */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem', maxHeight: '400px', overflowY: 'auto' }}>
                                {filteredUsers.map(user => (
                                    <div
                                        key={user.id}
                                        onClick={() => handleUserSelect(user)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '1rem',
                                            padding: '1rem',
                                            background: 'var(--color-input-bg)',
                                            borderRadius: '12px',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                            border: '2px solid transparent'
                                        }}
                                        onMouseOver={(e) => {
                                            e.currentTarget.style.background = 'rgba(255, 107, 53, 0.05)'
                                            e.currentTarget.style.borderColor = 'var(--color-primary)'
                                        }}
                                        onMouseOut={(e) => {
                                            e.currentTarget.style.background = 'var(--color-input-bg)'
                                            e.currentTarget.style.borderColor = 'transparent'
                                        }}
                                    >
                                        <img src={user.avatar} alt={user.name} style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }} />
                                        <div style={{ flex: 1 }}>
                                            <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.25rem' }}>{user.name}, {user.age}</h3>
                                            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                                {user.interests.join(' • ')}
                                            </p>
                                        </div>
                                        <User size={20} color="var(--color-text-muted)" />
                                    </div>
                                ))}
                                {filteredUsers.length === 0 && (
                                    <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem' }}>
                                        No users found
                                    </p>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <Button variant="secondary" onClick={() => setStep(3)} style={{ flex: 1, padding: '16px 24px' }}>Back</Button>
                            </div>
                        </div>
                    </div>
                )}

                {step === 5 && (
                    <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s ease', maxWidth: '500px', margin: '0 auto', paddingTop: '2rem' }}>
                        <div style={{
                            width: '100px',
                            height: '100px',
                            background: 'var(--color-primary)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 2.5rem'
                        }}>
                            <Check size={50} color="white" />
                        </div>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', fontWeight: '700', color: 'var(--color-text)' }}>It's a Date!</h2>
                        <p style={{ color: 'var(--color-text-muted)', marginBottom: '3rem', lineHeight: 1.6, fontSize: '1.1rem' }}>
                            You're all set for a <strong style={{ color: selectedDateType.color }}>{selectedDateType.label}</strong> at <strong style={{ color: 'var(--color-text)' }}>{selectedVenue.name}</strong><br />
                            on <strong style={{ color: 'var(--color-text)' }}>{date}</strong> at <strong style={{ color: 'var(--color-text)' }}>{time}</strong>.
                            <br /><br />
                            We've sent an invite to <strong style={{ color: 'var(--color-primary)' }}>{selectedUser.name}</strong>.
                        </p>
                        <Button onClick={() => { setStep(1); setDate(''); setTime(''); setSelectedVenue(null); setSelectedDateType(null); setSelectedUser(null); setSearchQuery(''); }}>Plan Another</Button>
                    </div>
                )}
            </div>
        </>
    )
}

export default DatePlanner
