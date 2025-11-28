import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import { Heart, X, MapPin, MessageCircle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabaseClient'

const Discover = () => {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [profiles, setProfiles] = useState([])
    const [currentIndex, setCurrentIndex] = useState(0)
    const [lastDirection, setLastDirection] = useState(null)
    const [loading, setLoading] = useState(true)
    const [showMatch, setShowMatch] = useState(false)
    const [matchedProfile, setMatchedProfile] = useState(null)

    // Fetch profiles from Supabase
    useEffect(() => {
        const fetchProfiles = async () => {
            if (!user) return

            try {
                setLoading(true)

                // 1. Get IDs of users I've already swiped on
                const { data: swipedData, error: swipedError } = await supabase
                    .from('matches')
                    .select('user2_id')
                    .eq('user1_id', user.id)

                if (swipedError) throw swipedError

                const swipedIds = (swipedData || []).map(row => row.user2_id)
                // Add current user to excluded list
                swipedIds.push(user.id)

                // 2. Fetch profiles excluding swiped ones
                const { data: profilesData, error: profilesError } = await supabase
                    .from('profiles')
                    .select('*')
                    .not('id', 'in', `(${swipedIds.join(',')})`)
                    .limit(20)

                if (profilesError) throw profilesError

                // Transform data to ensure image_url exists
                const validProfiles = (profilesData || []).map(p => ({
                    ...p,
                    image: p.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80',
                    age: p.age || 25, // Fallback age
                    location: p.location || 'Unknown Location'
                }))

                setProfiles(validProfiles)
            } catch (error) {
                console.error('Error fetching profiles:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchProfiles()
    }, [user])

    const handleSwipe = async (direction) => {
        if (!profiles[currentIndex] || !user) return

        const targetUser = profiles[currentIndex]
        const action = direction === 'right' ? 'like' : 'pass'

        setLastDirection(direction)

        try {
            // 1. Record the swipe in database
            const { error } = await supabase
                .from('matches')
                .insert([{
                    user1_id: user.id,
                    user2_id: targetUser.id,
                    action: action
                }])

            if (error) throw error

            // 2. Check for match if liked
            if (action === 'like') {
                const { data: matchData, error: matchError } = await supabase
                    .from('matches')
                    .select('*')
                    .eq('user1_id', targetUser.id)
                    .eq('user2_id', user.id)
                    .eq('action', 'like')
                    .single()

                if (matchData) {
                    // IT'S A MATCH!
                    setMatchedProfile(targetUser)
                    setShowMatch(true)
                }
            }

        } catch (error) {
            console.error('Error recording swipe:', error)
        }

        // Move to next card after animation
        setTimeout(() => {
            setCurrentIndex(prev => prev + 1)
            setLastDirection(null)
        }, 300)
    }

    const currentProfile = profiles[currentIndex]

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="container flex-center" style={{ minHeight: '100vh', paddingTop: '80px' }}>
                    <div style={{ color: 'var(--color-text-muted)' }}>Finding people near you...</div>
                </div>
            </>
        )
    }

    return (
        <>
            <Navbar />
            <div className="container flex-center" style={{ minHeight: '100vh', paddingTop: '80px', paddingBottom: '40px', flexDirection: 'column' }}>

                {/* Match Overlay */}
                {showMatch && matchedProfile && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0,0,0,0.9)',
                        zIndex: 2000,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        animation: 'fadeIn 0.5s ease'
                    }}>
                        <div style={{ fontSize: '3rem', fontWeight: '800', color: '#4ade80', marginBottom: '2rem', textShadow: '0 0 20px rgba(74, 222, 128, 0.5)' }}>
                            It's a Match!
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '3rem' }}>
                            <img
                                src={user?.user_metadata?.avatar_url || 'https://via.placeholder.com/150'}
                                alt="You"
                                style={{ width: '120px', height: '120px', borderRadius: '50%', border: '4px solid white', objectFit: 'cover' }}
                            />
                            <Heart size={48} color="#ff4d6d" fill="#ff4d6d" />
                            <img
                                src={matchedProfile.image}
                                alt={matchedProfile.name}
                                style={{ width: '120px', height: '120px', borderRadius: '50%', border: '4px solid white', objectFit: 'cover' }}
                            />
                        </div>
                        <div style={{ textAlign: 'center', color: 'white', marginBottom: '3rem', fontSize: '1.2rem' }}>
                            You and {matchedProfile.name} liked each other.
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', maxWidth: '300px' }}>
                            <Button
                                onClick={() => navigate('/messages')}
                                style={{ width: '100%', padding: '15px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
                            >
                                <MessageCircle size={20} /> Send a Message
                            </Button>
                            <button
                                onClick={() => setShowMatch(false)}
                                style={{
                                    background: 'transparent',
                                    border: '2px solid white',
                                    color: 'white',
                                    padding: '15px',
                                    borderRadius: '50px',
                                    fontSize: '1.1rem',
                                    cursor: 'pointer',
                                    fontWeight: '600'
                                }}
                            >
                                Keep Swiping
                            </button>
                        </div>
                    </div>
                )}

                {currentProfile ? (
                    <div style={{
                        width: '100%',
                        maxWidth: '380px',
                        height: '600px',
                        position: 'relative',
                        borderRadius: '24px',
                        overflow: 'hidden',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                        transform: lastDirection === 'left' ? 'translateX(-100vw) rotate(-20deg)' : lastDirection === 'right' ? 'translateX(100vw) rotate(20deg)' : 'none',
                        transition: 'transform 0.3s ease',
                        background: '#1a1a2e'
                    }}>
                        <img
                            src={currentProfile.image}
                            alt={currentProfile.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 50%, transparent 100%)',
                            padding: '40px 20px 100px',
                            color: 'white'
                        }}>
                            <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: '700' }}>{currentProfile.name}, {currentProfile.age}</h2>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#ccc' }}>
                                <MapPin size={16} /> {currentProfile.location}
                            </div>
                            <p style={{ fontSize: '1rem', lineHeight: 1.5, opacity: 0.9 }}>{currentProfile.bio || 'No bio yet.'}</p>

                            {/* Interests Tags */}
                            {currentProfile.interests && (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                                    {currentProfile.interests.slice(0, 3).map((interest, i) => (
                                        <span key={i} style={{
                                            background: 'rgba(255,255,255,0.2)',
                                            padding: '4px 10px',
                                            borderRadius: '15px',
                                            fontSize: '0.8rem'
                                        }}>
                                            {interest}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div style={{
                            position: 'absolute',
                            bottom: '30px',
                            left: 0,
                            right: 0,
                            display: 'flex',
                            justifyContent: 'center',
                            gap: '2rem'
                        }}>
                            <button
                                onClick={() => handleSwipe('left')}
                                style={{
                                    width: '64px',
                                    height: '64px',
                                    borderRadius: '50%',
                                    background: 'white',
                                    color: '#ff4d6d',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 5px 15px rgba(0,0,0,0.2)',
                                    transition: 'transform 0.2s ease',
                                    border: 'none',
                                    cursor: 'pointer'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                            >
                                <X size={32} />
                            </button>
                            <button
                                onClick={() => handleSwipe('right')}
                                style={{
                                    width: '64px',
                                    height: '64px',
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #ff4d6d, #ff758c)',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 5px 15px rgba(255, 77, 109, 0.4)',
                                    transition: 'transform 0.2s ease',
                                    border: 'none',
                                    cursor: 'pointer'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                            >
                                <Heart size={32} fill="white" />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s ease' }}>
                        <img
                            src="/no-profiles.png"
                            alt="No more profiles"
                            style={{
                                width: '200px',
                                height: '200px',
                                marginBottom: '1.5rem',
                                opacity: 0.8
                            }}
                        />
                        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>No more profiles!</h2>
                        <p style={{ color: '#a0a0b0', marginBottom: '2rem' }}>You've seen everyone in your area.</p>
                        <Button onClick={() => window.location.reload()}>Refresh</Button>
                    </div>
                )}
            </div>
        </>
    )
}

export default Discover
