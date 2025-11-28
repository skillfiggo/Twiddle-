import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import FreeshopSidebar from '../components/FreeshopSidebar'
import { MapPin, Clock } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabaseClient'

const mockItems = [
    {
        id: 1,
        title: 'Extra Concert Ticket',
        description: 'I have an extra ticket for the Jazz festival tonight. My friend cancelled last minute.',
        image: 'https://images.unsplash.com/photo-1514525253440-b393452e8d26?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
        user: 'Elena',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80',
        location: 'Downtown',
        time: '2h ago',
        status: 'available',
        requests: 3,
        category: 'Tickets'
    },
    {
        id: 2,
        title: 'Vintage Camera',
        description: 'Cleaning out my attic. Old film camera, unsure if it works but great for decor.',
        image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
        user: 'Marcus',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80',
        location: 'Brooklyn',
        time: '5h ago',
        status: 'available',
        requests: 12,
        category: 'Electronics'
    },
    {
        id: 3,
        title: 'Succulent Plant',
        description: 'Moving out and can\'t take my plants. Healthy succulent looking for a new home.',
        image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
        user: 'Sophia',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80',
        location: 'Queens',
        time: '1d ago',
        status: 'gifted',
        category: 'Plants'
    },
    {
        id: 4,
        title: 'Coffee Table',
        description: 'Glass coffee table, good condition. Pick up only.',
        image: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
        user: 'David',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80',
        location: 'Harlem',
        time: '2d ago',
        status: 'available',
        requests: 5,
        category: 'Furniture'
    }
]

const Freeshop = () => {
    const { user } = useAuth()
    const [items, setItems] = useState([])
    const [loading, setLoading] = useState(true)
    const [newItem, setNewItem] = useState({
        title: '',
        description: '',
        category: '',
        location: '',
        image: null
    })
    const [isPosting, setIsPosting] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')

    // Fetch items from database
    useEffect(() => {
        const fetchItems = async () => {
            try {
                setLoading(true)
                const { data, error } = await supabase
                    .from('freeshop_items')
                    .select(`
                        *,
                        profiles:user_id (
                            name,
                            avatar_url
                        )
                    `)
                    .order('created_at', { ascending: false })

                if (error) throw error

                // Transform data to match expected format
                const transformedItems = (data || []).map(item => ({
                    id: item.id,
                    title: item.title,
                    description: item.description,
                    image: item.image_url || 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
                    user: item.profiles?.name || 'Anonymous',
                    avatar: item.profiles?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80',
                    location: item.location || 'Unknown',
                    time: getTimeAgo(item.created_at),
                    status: item.status || 'available',
                    requests: item.requests_count || 0,
                    category: item.category || 'Other',
                    userId: item.user_id
                }))

                setItems(transformedItems)
            } catch (error) {
                console.error('Error fetching items:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchItems()
    }, [])

    // Helper function to calculate time ago
    const getTimeAgo = (dateString) => {
        const date = new Date(dateString)
        const now = new Date()
        const seconds = Math.floor((now - date) / 1000)

        if (seconds < 60) return 'Just now'
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
        if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
        return date.toLocaleDateString()
    }

    const handlePostItem = async () => {
        if (!newItem.title.trim() || !newItem.description.trim()) {
            alert('Please fill in title and description')
            return
        }

        if (!newItem.category.trim() || !newItem.location.trim()) {
            alert('Please fill in category and location')
            return
        }

        try {
            const { data, error } = await supabase
                .from('freeshop_items')
                .insert([{
                    title: newItem.title,
                    description: newItem.description,
                    image_url: newItem.image,
                    category: newItem.category,
                    location: newItem.location,
                    user_id: user?.id,
                    status: 'available',
                    requests_count: 0
                }])
                .select(`
                    *,
                    profiles:user_id (
                        name,
                        avatar_url
                    )
                `)

            if (error) throw error

            // Add new item to the list
            if (data && data.length > 0) {
                const newItemData = {
                    id: data[0].id,
                    title: data[0].title,
                    description: data[0].description,
                    image: data[0].image_url || 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
                    user: data[0].profiles?.name || 'You',
                    avatar: data[0].profiles?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80',
                    location: data[0].location,
                    time: 'Just now',
                    status: data[0].status,
                    requests: 0,
                    category: data[0].category,
                    userId: data[0].user_id
                }

                setItems([newItemData, ...items])
                setNewItem({ title: '', description: '', category: '', location: '', image: null })
                setIsPosting(false)
                alert('Item posted successfully!')
            }
        } catch (error) {
            console.error('Error posting item:', error)
            alert('Failed to post item. Please try again.')
        }
    }

    const handleRequest = (id) => {
        alert('Request sent to the owner! Good luck!')
    }

    const handleImageUpload = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0]
            const reader = new FileReader()
            reader.onload = (e) => {
                setNewItem({ ...newItem, image: e.target.result })
            }
            reader.readAsDataURL(file)
        }
    }

    const filteredItems = items.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory
        return matchesSearch && matchesCategory
    })

    return (
        <>
            <Navbar />
            <div className="container" style={{ paddingBottom: '100px', maxWidth: '1400px', margin: '0 auto', paddingTop: '100px' }}>

                <div className="freeshop-layout" style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '3rem', alignItems: 'start' }}>

                    {/* Sidebar */}
                    <aside className="freeshop-sidebar" style={{ position: 'sticky', top: '100px' }}>
                        <FreeshopSidebar
                            onPostClick={() => setIsPosting(true)}
                            onSearch={setSearchQuery}
                            selectedCategory={selectedCategory}
                            onCategorySelect={setSelectedCategory}
                        />
                    </aside>

                    {/* Main Content */}
                    <main>
                        <div style={{ marginBottom: '2rem' }}>
                            <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--color-text)', marginBottom: '0.5rem' }}>Freeshop</h1>
                            <p style={{ color: 'var(--color-text-muted)' }}>Dash out items you don't need, or find free treasures.</p>
                        </div>

                        {isPosting && (
                            <div style={{
                                background: 'var(--color-card-bg)',
                                borderRadius: '20px',
                                padding: '30px',
                                border: '1px solid var(--color-border)',
                                marginBottom: '2rem',
                                boxShadow: 'var(--shadow-card)',
                                animation: 'fadeIn 0.3s ease'
                            }}>
                                <h3 style={{ marginBottom: '1rem' }}>Post a Free Item</h3>
                                <input
                                    type="text"
                                    placeholder="Item Title (e.g., Vintage Lamp)"
                                    value={newItem.title}
                                    onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        borderRadius: '10px',
                                        border: '1px solid var(--color-border)',
                                        marginBottom: '1rem',
                                        background: 'var(--color-input-bg)',
                                        color: 'var(--color-text)'
                                    }}
                                />
                                <textarea
                                    placeholder="Description..."
                                    value={newItem.description}
                                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                                    rows={3}
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        borderRadius: '10px',
                                        border: '1px solid var(--color-border)',
                                        marginBottom: '1rem',
                                        background: 'var(--color-input-bg)',
                                        color: 'var(--color-text)',
                                        fontFamily: 'inherit',
                                        resize: 'none'
                                    }}
                                />

                                {/* Category */}
                                <input
                                    type="text"
                                    placeholder="Category (e.g., Electronics, Furniture, Books...)"
                                    value={newItem.category}
                                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        borderRadius: '10px',
                                        border: '1px solid var(--color-border)',
                                        marginBottom: '1rem',
                                        background: 'var(--color-input-bg)',
                                        color: 'var(--color-text)'
                                    }}
                                />

                                {/* Location */}
                                <input
                                    type="text"
                                    placeholder="Location (e.g., Downtown, Brooklyn...)"
                                    value={newItem.location}
                                    onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        borderRadius: '10px',
                                        border: '1px solid var(--color-border)',
                                        marginBottom: '1rem',
                                        background: 'var(--color-input-bg)',
                                        color: 'var(--color-text)'
                                    }}
                                />

                                {/* Image Upload */}
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{
                                        display: 'block',
                                        marginBottom: '0.5rem',
                                        color: 'var(--color-text)',
                                        fontWeight: '600',
                                        fontSize: '0.9rem'
                                    }}>
                                        Add Image (Optional)
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            borderRadius: '10px',
                                            border: '1px solid var(--color-border)',
                                            background: 'var(--color-input-bg)',
                                            color: 'var(--color-text)',
                                            cursor: 'pointer'
                                        }}
                                    />
                                    {newItem.image && (
                                        <div style={{ marginTop: '1rem', position: 'relative' }}>
                                            <img
                                                src={newItem.image}
                                                alt="Preview"
                                                style={{
                                                    width: '100%',
                                                    maxHeight: '200px',
                                                    objectFit: 'cover',
                                                    borderRadius: '10px'
                                                }}
                                            />
                                            <button
                                                onClick={() => setNewItem({ ...newItem, image: null })}
                                                style={{
                                                    position: 'absolute',
                                                    top: '10px',
                                                    right: '10px',
                                                    background: 'rgba(0,0,0,0.7)',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '50%',
                                                    width: '30px',
                                                    height: '30px',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '1.2rem'
                                                }}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                    <button
                                        onClick={() => setIsPosting(false)}
                                        style={{
                                            padding: '8px 20px',
                                            borderRadius: '10px',
                                            border: 'none',
                                            background: 'transparent',
                                            color: 'var(--color-text-muted)',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <Button onClick={handlePostItem}>Post Now</Button>
                                </div>
                            </div>
                        )}

                        {/* Items Grid */}
                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                                Loading items...
                            </div>
                        ) : (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                                gap: '1.5rem'
                            }}>
                                {filteredItems.length === 0 ? (
                                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                                        No items found. Be the first to post!
                                    </div>
                                ) : (
                                    filteredItems.map(item => (
                                        <div
                                            key={item.id}
                                            style={{
                                                background: 'var(--color-card-bg)',
                                                borderRadius: '15px',
                                                overflow: 'hidden',
                                                border: '1px solid var(--color-border)',
                                                boxShadow: 'var(--shadow-card)',
                                                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                                cursor: 'pointer'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.transform = 'translateY(-4px)'
                                                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.15)'
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = 'translateY(0)'
                                                e.currentTarget.style.boxShadow = 'var(--shadow-card)'
                                            }}
                                        >
                                            <div style={{
                                                width: '100%',
                                                height: '200px',
                                                overflow: 'hidden',
                                                background: '#f0f0f0'
                                            }}>
                                                <img
                                                    src={item.image}
                                                    alt={item.title}
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'cover'
                                                    }}
                                                />
                                            </div>

                                            <div style={{ padding: '1.25rem' }}>
                                                <div style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    marginBottom: '0.75rem'
                                                }}>
                                                    <img
                                                        src={item.avatar}
                                                        alt={item.user}
                                                        style={{
                                                            width: '32px',
                                                            height: '32px',
                                                            borderRadius: '50%',
                                                            marginRight: '0.5rem',
                                                            objectFit: 'cover'
                                                        }}
                                                    />
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--color-text)' }}>{item.user}</div>
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                            <Clock size={12} />
                                                            {item.time}
                                                        </div>
                                                    </div>
                                                    {item.status === 'gifted' && (
                                                        <span style={{
                                                            background: '#e0e0e0',
                                                            color: '#666',
                                                            padding: '4px 10px',
                                                            borderRadius: '8px',
                                                            fontSize: '0.7rem',
                                                            fontWeight: '600'
                                                        }}>
                                                            GIFTED
                                                        </span>
                                                    )}
                                                </div>

                                                <h3 style={{
                                                    fontSize: '1.1rem',
                                                    fontWeight: '700',
                                                    marginBottom: '0.5rem',
                                                    color: 'var(--color-text)'
                                                }}>{item.title}</h3>

                                                <p style={{
                                                    fontSize: '0.85rem',
                                                    color: 'var(--color-text-muted)',
                                                    marginBottom: '0.75rem',
                                                    lineHeight: '1.4',
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 2,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden'
                                                }}>{item.description}</p>

                                                <div style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    fontSize: '0.8rem',
                                                    color: 'var(--color-text-muted)',
                                                    marginBottom: '1rem'
                                                }}>
                                                    <MapPin size={14} style={{ marginRight: '0.25rem' }} />
                                                    {item.location}
                                                </div>

                                                {item.status === 'available' && (
                                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                        <Button
                                                            onClick={() => handleRequest(item.id)}
                                                            style={{ flex: 1, padding: '10px', fontSize: '0.85rem' }}
                                                        >
                                                            Request Item
                                                        </Button>
                                                        {item.requests > 0 && (
                                                            <span style={{
                                                                fontSize: '0.75rem',
                                                                color: 'var(--color-text-muted)',
                                                                whiteSpace: 'nowrap'
                                                            }}>
                                                                {item.requests} requests
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </>
    )
}

export default Freeshop
