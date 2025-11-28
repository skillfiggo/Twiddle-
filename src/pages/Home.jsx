import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import EventWidget from '../components/EventWidget'
import FreeshopWidget from '../components/FreeshopWidget'
import AdsWidget from '../components/AdsWidget'
import CreatePostWidget from '../components/CreatePostWidget'
import OnlineIndicator from '../components/OnlineIndicator'
import OnlineUsersWidget from '../components/OnlineUsersWidget'
import ConfirmDialog from '../components/ConfirmDialog'
import FloatingChatButton from '../components/FloatingChatButton'
import { Heart, X, Sparkles, CheckCircle, MoreHorizontal, Trash2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabaseClient'

const Home = () => {
    const { user } = useAuth()
    const [posts, setPosts] = useState([])
    const [loading, setLoading] = useState(true)
    const [userProfile, setUserProfile] = useState(null)
    const [starCredits, setStarCredits] = useState(500)
    const [activeMenuPostId, setActiveMenuPostId] = useState(null)
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
    const [postToDelete, setPostToDelete] = useState(null)

    // Calculate relevance score for interest-based algorithm
    const calculateRelevanceScore = (post, profile) => {
        let score = 0
        const userInterests = profile?.interests || []
        const postTags = post.tags || []
        const authorInterests = post.profiles?.interests || []

        // Tag matching (10 points per match, max 40)
        const tagMatches = postTags.filter(tag =>
            userInterests.some(interest =>
                interest.toLowerCase() === tag.toLowerCase()
            )
        ).length
        score += Math.min(tagMatches * 10, 40)

        // Shared interests with author (10 points per match, max 30)
        const sharedInterests = authorInterests.filter(interest =>
            userInterests.some(userInt =>
                userInt.toLowerCase() === interest.toLowerCase()
            )
        ).length
        score += Math.min(sharedInterests * 10, 30)

        // Recency (0-30 points based on age)
        const hoursSincePost = (Date.now() - new Date(post.created_at)) / (1000 * 60 * 60)
        const recencyScore = Math.max(0, 30 - (hoursSincePost / 2))
        score += recencyScore

        return score
    }

    // Fetch user profile and posts
    const fetchFeed = async () => {
        if (!user) return

        try {
            setLoading(true)

            // 1. Get user profile and interests
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single()

            if (profileError) throw profileError
            setUserProfile(profile)

            // 2. Fetch all posts
            console.log('Fetching posts...')
            const { data: allPosts, error: postsError } = await supabase
                .from('posts')
                .select('*')
                .order('created_at', { ascending: false })

            if (postsError) {
                console.error('Supabase posts error:', postsError)
                throw postsError
            }
            console.log('Fetched posts raw:', allPosts)

            // 3. Fetch profiles for these posts
            const userIds = [...new Set(allPosts.map(post => post.user_id))]
            const { data: profiles, error: profilesError } = await supabase
                .from('profiles')
                .select('id, name, avatar_url')
                .in('id', userIds)

            if (profilesError) {
                console.error('Error fetching profiles:', profilesError)
            }

            // Create a map for quick lookup
            const profilesMap = (profiles || []).reduce((acc, p) => {
                acc[p.id] = p
                return acc
            }, {})

            // 4. Score and sort posts
            const scoredPosts = (allPosts || []).map(post => {
                const authorProfile = profilesMap[post.user_id]
                return {
                    ...post,
                    user: authorProfile?.name || 'Anonymous',
                    // age: authorProfile?.age, // Removed age as it doesn't exist
                    avatar: authorProfile?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(authorProfile?.name || 'User')}&background=ff6b35&color=fff&size=80&bold=true`,
                    time: getTimeAgo(post.created_at),
                    wish: post.content,
                    profiles: authorProfile, // Keep for relevance score calculation
                    score: calculateRelevanceScore(post, profile)
                }
            })

            scoredPosts.sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score
                return new Date(b.created_at) - new Date(a.created_at)
            })

            setPosts(scoredPosts)
        } catch (error) {
            console.error('Error fetching feed:', error)
            setPosts([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchFeed()
    }, [user])

    // Helper function to format time
    const getTimeAgo = (timestamp) => {
        const seconds = Math.floor((Date.now() - new Date(timestamp)) / 1000)
        if (seconds < 60) return 'Just now'
        const minutes = Math.floor(seconds / 60)
        if (minutes < 60) return `${minutes}m ago`
        const hours = Math.floor(minutes / 60)
        if (hours < 24) return `${hours}h ago`
        const days = Math.floor(hours / 24)
        return `${days}d ago`
    }

    const handleGrant = async (post) => {
        if (!user) {
            alert('Please log in to grant wishes')
            return
        }

        // Prevent granting own wish
        if (user.id === post.user_id) {
            alert('You cannot grant your own wish!')
            return
        }

        try {
            // 1. Check if granter has enough coins
            const { data: granterProfile, error: granterError } = await supabase
                .from('profiles')
                .select('coins')
                .eq('id', user.id)
                .single()

            if (granterError) throw granterError

            if (granterProfile.coins < 100) {
                alert('Insufficient coins! You need 100 coins to grant a wish.')
                return
            }

            // 2. Deduct 100 coins from granter
            const { error: deductError } = await supabase
                .from('profiles')
                .update({ coins: granterProfile.coins - 100 })
                .eq('id', user.id)

            if (deductError) throw deductError

            // 3. Add 30 coins to wish owner
            const { error: creditError } = await supabase
                .rpc('increment_coins', { user_id: post.user_id, amount: 30 })

            // If RPC doesn't exist, fallback to direct update
            if (creditError) {
                const { data: ownerProfile } = await supabase
                    .from('profiles')
                    .select('coins')
                    .eq('id', post.user_id)
                    .single()

                await supabase
                    .from('profiles')
                    .update({ coins: (ownerProfile?.coins || 0) + 30 })
                    .eq('id', post.user_id)
            }

            // 4. Create wish grant record
            const { error: grantError } = await supabase
                .from('wish_grants')
                .insert({
                    post_id: post.id,
                    granter_id: user.id,
                    owner_id: post.user_id,
                    coins_spent: 100,
                    status: 'pending'
                })

            if (grantError) throw grantError

            // 5. Create notifications
            const notifications = [
                {
                    user_id: user.id,
                    type: 'wish_granted',
                    title: 'Wish Granted!',
                    message: `You spent 100 coins to grant a wish. The wish owner received 30 coins.`,
                    link: null
                },
                {
                    user_id: post.user_id,
                    type: 'wish_received',
                    title: 'Someone Wants to Grant Your Wish!',
                    message: `Someone wants to grant your wish! You received 30 coins. Check your wish to accept the grant.`,
                    link: `/profile` // Link to their profile where they can see grants
                }
            ]

            const { error: notifError } = await supabase
                .from('notifications')
                .insert(notifications)

            if (notifError) console.error('Error creating notifications:', notifError)

            // 6. Update local state
            setStarCredits(prev => prev - 100)
            setPosts(prev => prev.filter(w => w.id !== post.id))

            alert(`Wish granted! 100 coins spent. The wish owner received 30 coins and can now accept your grant.`)

        } catch (error) {
            console.error('Error granting wish:', error)
            alert('Failed to grant wish. Please try again.')
        }
    }

    const handleIgnore = (id) => {
        setPosts(prev => prev.filter(w => w.id !== id))
    }

    const handlePost = async (newPost) => {
        // Refresh the feed after post creation
        await fetchFeed()
    }

    const handleVote = (postId, optionIndex) => {
        setPosts(prev => prev.map(post => {
            if (post.id === postId && post.type === 'poll') {
                const newOptions = [...post.options]
                newOptions[optionIndex].votes += 1
                return { ...post, options: newOptions, voted: true }
            }
            return post
        }))
    }

    const handleQuizAnswer = (postId, optionIndex) => {
        setPosts(prev => prev.map(post => {
            if (post.id === postId && post.type === 'quiz') {
                return { ...post, selectedAnswer: optionIndex, answered: true }
            }
            return post
        }))
    }

    const handleDelete = (postId) => {
        setPostToDelete(postId)
        setDeleteConfirmOpen(true)
        setActiveMenuPostId(null)
    }

    const confirmDelete = async () => {
        if (!postToDelete) return

        try {
            const { error } = await supabase
                .from('posts')
                .delete()
                .eq('id', postToDelete)

            if (error) throw error

            setPosts(prev => prev.filter(post => post.id !== postToDelete))
            setDeleteConfirmOpen(false)
            setPostToDelete(null)
        } catch (error) {
            console.error('Error deleting post:', error)
            alert('Failed to delete post. Please try again.')
            setDeleteConfirmOpen(false)
            setPostToDelete(null)
        }
    }

    const cancelDelete = () => {
        setDeleteConfirmOpen(false)
        setPostToDelete(null)
    }

    return (
        <>
            <Navbar starCredits={starCredits} />

            <ConfirmDialog
                isOpen={deleteConfirmOpen}
                title="Delete Post?"
                message="Are you sure you want to delete this post? This action cannot be undone."
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
            />

            <div className="container" style={{ paddingBottom: '100px', maxWidth: '1400px', margin: '0 auto' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(12, 1fr)',
                    gap: '2rem',
                    marginTop: '8rem'
                }}>
                    {/* Left Sidebar */}
                    <div className="sidebar left-sidebar" style={{
                        gridColumn: 'span 3',
                        position: 'sticky',
                        top: '100px',
                        height: 'calc(100vh - 120px)',
                        overflowY: 'auto',
                        paddingRight: '10px'
                    }}>
                        <div className="desktop-only">
                            <EventWidget />
                            <FreeshopWidget />
                        </div>
                    </div>

                    {/* Main Feed */}
                    <div style={{ gridColumn: 'span 6', maxWidth: '600px', margin: '0 auto', width: '100%' }} className="main-feed">
                        <div style={{ marginBottom: '2rem' }}>
                            <CreatePostWidget onPost={handlePost} />
                        </div>

                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                                <div style={{ fontSize: '1.2rem' }}>Loading your personalized feed...</div>
                            </div>
                        ) : posts.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                                <Sparkles size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                                <div style={{ fontSize: '1.2rem' }}>No posts yet</div>
                                <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Be the first to create a post!</div>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {posts.map(post => {
                                    const displayName = post.user || 'Anonymous'
                                    const displayAge = post.age || ''
                                    const displayAvatar = post.avatar || 'https://via.placeholder.com/50'
                                    const displayTime = post.time || 'Just now'
                                    const displayContent = post.wish || post.content || ''
                                    const displayImage = post.image || post.image_url
                                    const displayTags = post.tags || []
                                    const displayQuestion = post.question || post.content
                                    const displayOptions = post.options || post.poll_options || post.quiz_options || []

                                    return (
                                        <div key={post.id} style={{
                                            background: 'var(--color-card-bg)',
                                            borderRadius: '20px',
                                            padding: '20px',
                                            boxShadow: 'var(--color-card)',
                                            border: '1px solid var(--color-border)',
                                            animation: 'fadeIn 0.5s ease'
                                        }}>
                                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                                                <div style={{ position: 'relative', flexShrink: 0 }}>
                                                    <img src={displayAvatar} alt={displayName} style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} />
                                                    {post.user_id && <OnlineIndicator userId={post.user_id} size={14} />}
                                                </div>
                                                <div>
                                                    <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>{displayName}{displayAge && `, ${displayAge}`}</h3>
                                                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{displayTime}</span>
                                                </div>
                                                {user && user.id === post.user_id && (
                                                    <div style={{ marginLeft: 'auto', position: 'relative' }}>
                                                        <button
                                                            onClick={() => setActiveMenuPostId(activeMenuPostId === post.id ? null : post.id)}
                                                            style={{
                                                                background: 'transparent',
                                                                border: 'none',
                                                                cursor: 'pointer',
                                                                padding: '8px',
                                                                borderRadius: '50%',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: 'var(--color-text-muted)',
                                                                transition: 'background 0.2s'
                                                            }}
                                                            onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-input-bg)'}
                                                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                                        >
                                                            <MoreHorizontal size={20} />
                                                        </button>
                                                        {activeMenuPostId === post.id && (
                                                            <div
                                                                onClick={(e) => e.stopPropagation()}
                                                                style={{
                                                                    position: 'absolute',
                                                                    top: '100%',
                                                                    right: '0',
                                                                    background: 'var(--color-card-bg)',
                                                                    border: '1px solid var(--color-border)',
                                                                    borderRadius: '8px',
                                                                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                                                    zIndex: 10,
                                                                    minWidth: '150px',
                                                                    overflow: 'hidden'
                                                                }}
                                                            >
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleDelete(post.id);
                                                                    }}
                                                                    style={{
                                                                        width: '100%',
                                                                        padding: '12px 16px',
                                                                        border: 'none',
                                                                        background: 'transparent',
                                                                        cursor: 'pointer',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        gap: '8px',
                                                                        color: '#ef4444',
                                                                        fontSize: '0.9rem',
                                                                        fontWeight: '500',
                                                                        textAlign: 'left'
                                                                    }}
                                                                    onMouseOver={(e) => e.currentTarget.style.background = '#fee2e2'}
                                                                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                                                >
                                                                    <Trash2 size={16} /> Delete Post
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {post.type === 'wish' && (
                                                <>
                                                    <p style={{ fontSize: '1.1rem', lineHeight: 1.5, marginBottom: '1.5rem', color: 'var(--color-text)' }}>
                                                        <Sparkles size={16} style={{ display: 'inline', color: 'var(--color-accent)', marginRight: '5px' }} />
                                                        {displayContent}
                                                    </p>
                                                    {displayImage && (
                                                        <div style={{ marginBottom: '1.5rem' }}>
                                                            <img src={displayImage} alt="Wish attachment" style={{ width: '100%', borderRadius: '12px', objectFit: 'cover' }} />
                                                        </div>
                                                    )}
                                                </>
                                            )}

                                            {displayTags.length > 0 && (
                                                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                                    {displayTags.map((tag, i) => (
                                                        <span key={i} style={{
                                                            fontSize: '0.8rem',
                                                            background: '#f3f4f6',
                                                            padding: '4px 12px',
                                                            borderRadius: '12px',
                                                            color: 'var(--color-text-muted)'
                                                        }}>#{tag}</span>
                                                    ))}
                                                </div>
                                            )}

                                            <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                                                <button
                                                    onClick={() => handleIgnore(post.id)}
                                                    style={{
                                                        flex: 1,
                                                        padding: '10px',
                                                        background: 'transparent',
                                                        border: '1px solid var(--color-border)',
                                                        borderRadius: '12px',
                                                        color: 'var(--color-text-muted)',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '0.5rem',
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                    onMouseOver={(e) => e.currentTarget.style.background = '#f3f4f6'}
                                                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                                >
                                                    <X size={18} /> Ignore
                                                </button>
                                                <button
                                                    onClick={() => handleGrant(post)}
                                                    style={{
                                                        flex: 1,
                                                        padding: '10px',
                                                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                                                        border: 'none',
                                                        borderRadius: '12px',
                                                        color: 'white',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '0.5rem',
                                                        fontWeight: '600',
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                                    onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                                >
                                                    <Heart size={18} fill="white" /> {post.type === 'wish' ? 'Grant Wish' : 'Like'}
                                                </button>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Right Sidebar */}
                    <div className="sidebar right-sidebar" style={{
                        gridColumn: 'span 3',
                        position: 'sticky',
                        top: '100px',
                        height: 'calc(100vh - 120px)',
                        overflowY: 'auto',
                        paddingLeft: '10px'
                    }}>
                        <style>{`
                            @media (max-width: 768px) {
                                .right-sidebar {
                                    display: none !important;
                                }
                            }
                        `}</style>
                        <div className="desktop-only">
                            <OnlineUsersWidget />
                            <AdsWidget />
                        </div>
                    </div>
                </div>
            </div>

            <FloatingChatButton />
        </>
    )
}

export default Home
