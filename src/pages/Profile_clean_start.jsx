import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import { Camera, MapPin, Briefcase, Clock, Gift, Users, Image, Settings, Calendar, Heart, MessageCircle, Share2, Edit3, X, MoreHorizontal, Trash2 } from 'lucide-react'
import AdsWidget from '../components/AdsWidget'
import OnlineUsersWidget from '../components/OnlineUsersWidget'
import CreatePostWidget from '../components/CreatePostWidget'
import ConfirmDialog from '../components/ConfirmDialog'
import FloatingChatButton from '../components/FloatingChatButton'
import MatchProfileView from '../components/MatchProfileView'
import MatchProfileEdit from '../components/MatchProfileEdit'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabaseClient'

const Profile = () => {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState('posts')
    const [isEditing, setIsEditing] = useState(false)
    const [isEditingMatch, setIsEditingMatch] = useState(false)
    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)
    const [uploadingCover, setUploadingCover] = useState(false)
    const [avatarUrl, setAvatarUrl] = useState('')
    const [coverPhotoUrl, setCoverPhotoUrl] = useState('')
    const [activeMenuPostId, setActiveMenuPostId] = useState(null)
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
    const [postToDelete, setPostToDelete] = useState(null)
    const [profile, setProfile] = useState({
        name: '',
        age: null,
        location: '',
        occupation: '',
        bio: '',
        interests: [],
        // Match profile fields
        gender: '',
        gender_preference: '',
        looking_for: '',
        age_min: 18,
        age_max: 99,
        distance_preference: 50,
        lifestyle: {},
        height: null,
        education: ''
    })


    // Fetch user profile from Supabase
    useEffect(() => {
        const fetchProfile = async () => {
            if (!user) return

            try {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single()

                if (error) throw error

                if (data) {
                    setProfile({
                        name: data.name || 'User',
                        age: data.age || null,
                        location: data.location || '',
                        occupation: data.occupation || '',
                        bio: data.bio || '',
                        interests: data.interests || [],
                        // Match profile fields
                        gender: data.gender || '',
                        gender_preference: data.gender_preference || '',
                        looking_for: data.looking_for || '',
                        age_min: data.age_min || 18,
                        age_max: data.age_max || 99,
                        distance_preference: data.distance_preference || 50,
                        lifestyle: data.lifestyle || {},
                        height: data.height || null,
                        education: data.education || ''
                    })
                    setAvatarUrl(data.avatar_url || '')
                    setCoverPhotoUrl(data.cover_photo_url || '')
                }
            } catch (error) {
                console.error('Error fetching profile:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchProfile()
    }, [user])

    const [userPosts, setUserPosts] = useState([])

    // Fetch user posts
    useEffect(() => {
        const fetchPosts = async () => {
            if (!user) return

            try {
                const { data, error } = await supabase
                    .from('posts')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false })

                if (error) throw error

                if (data) {
                    setUserPosts(data)
                }
            } catch (error) {
                console.error('Error fetching posts:', error)
            }
        }

        fetchPosts()
    }, [user])

    const mockEvents = [
        { id: 1, title: 'Jazz Night at Blue Note', date: 'Oct 15, 2023', status: 'Attended', image: 'https://images.unsplash.com/photo-1511192336575-5a79eb6745bf?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80' },
        { id: 2, title: 'Central Park Marathon', date: 'Nov 5, 2023', status: 'Attending', image: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80' },
        { id: 3, title: 'Sushi Making Workshop', date: 'Nov 12, 2023', status: 'Attending', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80' },
    ]

    const tabs = [
        { id: 'posts', label: 'Posts' },
        { id: 'match', label: 'Match' },
        { id: 'events', label: 'Events' },
        { id: 'freeshop', label: 'Freeshop' },
    ]

    const handleChange = (e) => {
        const { name, value } = e.target
        setProfile(prev => ({ ...prev, [name]: value }))
    }

    const handleSave = async () => {
        if (!user) return

        try {
            const { error } = await supabase
                .from('profiles')
                .update({
                    name: profile.name,
                    age: profile.age ? parseInt(profile.age) : null,
                    location: profile.location,
                    occupation: profile.occupation,
                    bio: profile.bio,
                    interests: profile.interests,
                    updated_at: new Date().toISOString()
                })
                .eq('id', user.id)

            if (error) throw error

            alert('Profile updated successfully!')
            setIsEditing(false)
        } catch (error) {
            console.error('Error updating profile:', error)
            alert('Failed to update profile. Please try again.')
        }
    }

    const handleMatchSave = async () => {
        if (!user) return

        try {
            const { error } = await supabase
                .from('profiles')
                .update({
                    gender: profile.gender,
                    gender_preference: profile.gender_preference,
                    looking_for: profile.looking_for,
                    age_min: profile.age_min ? parseInt(profile.age_min) : 18,
                    age_max: profile.age_max ? parseInt(profile.age_max) : 99,
                    distance_preference: profile.distance_preference ? parseInt(profile.distance_preference) : 50,
                    lifestyle: profile.lifestyle,
                    height: profile.height ? parseInt(profile.height) : null,
                    education: profile.education,
                    interests: profile.interests,
                    updated_at: new Date().toISOString()
                })
                .eq('id', user.id)

            if (error) throw error

            alert('Match profile updated successfully!')
            setIsEditingMatch(false)
        } catch (error) {
            console.error('Error updating match profile:', error)
            alert('Failed to update match profile. Please try again.')
        }
    }

    const handleAvatarUpload = async (event) => {
        const file = event.target.files?.[0]
        if (!file || !user) return

        // Validate file
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file')
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB')
            return
        }

        try {
            setUploading(true)

            // Create unique filename
            const fileExt = file.name.split('.').pop()
            const fileName = `${user.id}/${Date.now()}.${fileExt}`

            // Upload to Supabase Storage
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, file, {
                    cacheControl: '3600',
                    upsert: false
                })

            if (uploadError) throw uploadError

            // Get public URL
            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(uploadData.path)

            // Update profile with new avatar URL
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ avatar_url: publicUrl })
                .eq('id', user.id)

            if (updateError) throw updateError

            setAvatarUrl(publicUrl)
            alert('Profile picture updated successfully!')
        } catch (error) {
            console.error('Error uploading avatar:', error)
            alert('Failed to upload image. Please try again.')
        } finally {
            setUploading(false)
        }
    }

    const handleCoverPhotoUpload = async (event) => {
        const file = event.target.files?.[0]
        if (!file || !user) return

        // Validate file
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file')
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB')
            return
        }

        try {
            setUploadingCover(true)

            // Create unique filename
            const fileExt = file.name.split('.').pop()
            const fileName = `${user.id}/cover_${Date.now()}.${fileExt}`

            // Upload to Supabase Storage
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, file, {
                    cacheControl: '3600',
                    upsert: false
                })

            if (uploadError) throw uploadError

            // Get public URL
            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(uploadData.path)

            // Update profile with new cover photo URL
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ cover_photo_url: publicUrl })
                .eq('id', user.id)

            if (updateError) throw updateError

            setCoverPhotoUrl(publicUrl)
            alert('Cover photo updated successfully!')
        } catch (error) {
            console.error('Error uploading cover photo:', error)
            alert('Failed to upload cover photo. Please try again.')
        } finally {
            setUploadingCover(false)
        }
    }


    const handleDeletePost = (postId) => {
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

            setUserPosts(prev => prev.filter(post => post.id !== postToDelete))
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

    const handleNewPost = (newPost) => {
        setUserPosts([newPost, ...userPosts])
    }

    // Generate placeholder avatar URL
    const getAvatarUrl = () => {
        if (avatarUrl) return avatarUrl
        // Fallback to UI Avatars with user's name
        const name = profile.name || 'User'
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=ff6b35&color=fff&size=200&bold=true`
    }

    return (
        <>
            <Navbar />

            <ConfirmDialog
                isOpen={deleteConfirmOpen}
                title="Delete Post?"
                message="Are you sure you want to delete this post? This action cannot be undone."
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
            />
            <div style={{ paddingTop: '70px', background: 'var(--color-bg)', minHeight: '100vh' }}>
                <div className="profile-container" style={{
                    maxWidth: '1400px',
                    margin: '0 auto',
                    padding: '20px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 320px',
                    gap: '20px',
                    alignItems: 'start'
                }}>
                    {/* Profile Content */}
                    <div style={{ width: '100%' }}>
                        {/* Cover Photo */}
                        <div className="profile-cover" style={{
                            position: 'relative',
                            height: '350px',
                            background: coverPhotoUrl ? 'none' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            backgroundImage: coverPhotoUrl ? `url(${coverPhotoUrl})` : 'url(https://images.unsplash.com/photo-1579546929518-9e396f3cc809?ixlib=rb-1.2.1&auto=format&fit=crop&w=2000&q=80)',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            borderRadius: '16px 16px 0 0'
                        }}>
                            <input
                                type="file"
                                id="cover-photo-upload"
                                accept="image/*"
                                onChange={handleCoverPhotoUpload}
                                style={{ display: 'none' }}
                            />
                            <label
                                htmlFor="cover-photo-upload"
                                style={{
                                    position: 'absolute',
                                    bottom: '20px',
                                    right: '20px',
                                    background: uploadingCover ? '#ccc' : 'var(--color-card-bg)',
                                    padding: '10px 16px',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontWeight: '600',
                                    fontSize: '0.9rem',
                                    color: 'var(--color-text)',
                                    cursor: uploadingCover ? 'not-allowed' : 'pointer',
                                    border: 'none',
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseOver={(e) => !uploadingCover && (e.currentTarget.style.background = 'var(--color-input-bg)')}
                                onMouseOut={(e) => !uploadingCover && (e.currentTarget.style.background = 'var(--color-card-bg)')}
                            >
                                {uploadingCover ? (
                                    <>
                                        <div style={{ width: '18px', height: '18px', border: '2px solid var(--color-primary)', borderTop: '2px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        <Camera size={18} /> Edit cover photo
                                    </>
                                )}
                            </label>
                        </div>

                        {/* Profile Header */}
                        <div style={{
                            background: 'var(--color-card-bg)',
                            borderBottom: '1px solid var(--color-border)',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                            borderRadius: '0 0 16px 16px',
                            marginBottom: '20px',
                            padding: '0 20px'
                        }}>
                            <div style={{ position: 'relative' }}>
                                {/* Avatar & Info */}
                                <div className="profile-header-container" style={{
                                    display: 'flex',
                                    alignItems: 'flex-end',
                                    gap: '20px',
                                    paddingBottom: '20px'
                                }}>
                                    {/* Avatar */}
                                    <div className="profile-avatar" style={{
                                        width: '168px',
                                        height: '168px',
                                        borderRadius: '50%',
                                        background: 'linear-gradient(45deg, var(--color-primary), var(--color-secondary))',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '4rem',
                                        color: 'white',
                                        position: 'relative',
                                        marginTop: '-84px',
                                        border: '4px solid white',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                        flexShrink: 0,
                                        aspectRatio: '1/1',
                                        overflow: 'hidden'
                                    }}>
                                        {avatarUrl ? (
                                            <img
                                                src={getAvatarUrl()}
                                                alt={profile.name}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            <span>{profile.name.charAt(0)}</span>
                                        )}
                                        <input
                                            type="file"
                                            id="avatar-upload"
                                            accept="image/*"
                                            onChange={handleAvatarUpload}
                                            style={{ display: 'none' }}
                                        />
                                        <label
                                            htmlFor="avatar-upload"
                                            style={{
                                                position: 'absolute',
                                                bottom: '8px',
                                                right: '8px',
                                                background: uploading ? '#ccc' : 'var(--color-card-bg)',
                                                padding: '8px',
                                                borderRadius: '50%',
                                                cursor: uploading ? 'not-allowed' : 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                border: '2px solid white',
                                                transition: 'transform 0.2s',
                                                zIndex: 10,
                                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                                            }}
                                            onMouseOver={(e) => !uploading && (e.currentTarget.style.transform = 'scale(1.1)')}
                                            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                        >
                                            {uploading ? (
                                                <div style={{ width: '18px', height: '18px', border: '2px solid var(--color-primary)', borderTop: '2px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                                            ) : (
                                                <Camera size={18} color="var(--color-text)" />
                                            )}
                                        </label>
                                    </div>

                                    {/* Name & Stats */}
                                    <div className="profile-name-section" style={{ flex: 1, paddingTop: '20px' }}>
                                        <h1 className="profile-name" style={{
                                            fontSize: '2rem',
                                            fontWeight: '700',
                                            marginBottom: '4px',
                                            color: 'var(--color-text)'
                                        }}>
                                            {profile.name}
                                        </h1>
                                        <p style={{
                                            color: 'var(--color-text-muted)',
                                            fontSize: '0.95rem',
                                            marginBottom: '8px'
                                        }}>
                                            12 Attended Events â€?5 Freeshop Items
                                        </p>

                                    </div>

                                    {/* Action Buttons */}
                                    <div className="profile-header-actions" style={{
                                        display: 'flex',
                                        gap: '12px',
                                        paddingTop: '20px'
                                    }}>
                                        <Button variant="primary" onClick={() => navigate('/events')} style={{ padding: '10px 24px' }}>
                                            Create Event
                                        </Button>
                                        {isEditing ? (
                                            <>
                                                <Button variant="primary" onClick={handleSave} style={{ padding: '10px 24px' }}>
                                                    Save
                                                </Button>
                                                <Button variant="secondary" onClick={() => setIsEditing(false)} style={{ padding: '10px 24px' }}>
                                                    Cancel
                                                </Button>
                                            </>
                                        ) : (
                                            <Button variant="secondary" onClick={() => setIsEditing(true)} style={{ padding: '10px 24px' }}>
                                                Edit Profile
                                            </Button>
                                        )}
                                        <button style={{
                                            background: '#e4e6eb',
                                            padding: '10px 16px',
                                            borderRadius: '8px',
                                            border: 'none',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            fontWeight: '600',
                                            color: 'var(--color-text)'
                                        }}>
                                            <Settings size={18} />
                                        </button>
                                    </div>
                                </div>

                                {/* Tabs */}
                                <div style={{
                                    display: 'flex',
                                    gap: '8px',
                                    borderTop: '1px solid var(--color-border)',
                                    paddingTop: '0'
                                }}>
                                    {tabs.map(tab => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id)}
                                            style={{
                                                background: 'transparent',
                                                border: 'none',
                                                padding: '16px 20px',
                                                fontSize: '0.95rem',
                                                fontWeight: '600',
                                                color: activeTab === tab.id ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                                cursor: 'pointer',
                                                position: 'relative',
                                                transition: 'all 0.2s ease',
                                                borderBottom: activeTab === tab.id ? '3px solid var(--color-primary)' : '3px solid transparent'
                                            }}
                                            onMouseOver={(e) => {
                                                if (activeTab !== tab.id) {
                                                    e.currentTarget.style.background = '#f0f2f5'
                                                }
                                            }}
                                            onMouseOut={(e) => {
                                                e.currentTarget.style.background = 'transparent'
                                            }}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Tab Content */}
                        {activeTab === 'posts' && (
                            <div className="profile-content-grid" style={{
                                display: 'grid',
                                gridTemplateColumns: '360px 1fr',
                                gap: '20px',
                                alignItems: 'start'
                            }}>
                                {/* Left Column - Intro */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {/* Intro Card */}
                                    <div style={{
                                        background: 'var(--color-card-bg)',
                                        borderRadius: '12px',
                                        padding: '20px',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                        border: '1px solid var(--color-border)'
                                    }}>
                                        <h3 style={{
                                            fontSize: '1.25rem',
                                            fontWeight: '700',
                                            marginBottom: '16px',
                                            color: 'var(--color-text)'
                                        }}>
                                            Match Profile
                                        </h3>

                                        {isEditing ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                <div>
                                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.9rem' }}>Bio</label>
                                                    <textarea
                                                        name="bio"
                                                        value={profile.bio}
                                                        onChange={handleChange}
                                                        placeholder="Tell us about yourself..."
                                                        style={{
                                                            width: '100%',
                                                            padding: '12px',
                                                            borderRadius: '8px',
                                                            border: '2px solid var(--color-border)',
                                                            background: 'var(--color-input-bg)',
                                                            color: 'var(--color-text)',
                                                            fontSize: '1rem',
                                                            minHeight: '100px',
                                                            resize: 'vertical',
                                                            fontFamily: 'inherit'
                                                        }}
                                                    />
                                                </div>
                                                <div>
                                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.9rem' }}>Occupation</label>
                                                    <input
                                                        type="text"
                                                        name="occupation"
                                                        value={profile.occupation}
                                                        onChange={handleChange}
                                                        placeholder="Your occupation"
                                                        style={{
                                                            width: '100%',
                                                            padding: '12px',
                                                            borderRadius: '8px',
                                                            border: '2px solid var(--color-border)',
                                                            background: 'var(--color-input-bg)',
                                                            color: 'var(--color-text)',
                                                            fontSize: '1rem'
                                                        }}
                                                    />
                                                </div>
                                                <div>
                                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.9rem' }}>Location</label>
                                                    <input
                                                        type="text"
                                                        name="location"
                                                        value={profile.location}
                                                        onChange={handleChange}
                                                        placeholder="City, State"
                                                        style={{
                                                            width: '100%',
                                                            padding: '12px',
                                                            borderRadius: '8px',
                                                            border: '2px solid var(--color-border)',
                                                            background: 'var(--color-input-bg)',
                                                            color: 'var(--color-text)',
                                                            fontSize: '1rem'
                                                        }}
                                                    />
                                                </div>
                                                <div>
                                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)', fontSize: '0.9rem' }}>Age</label>
                                                    <input
                                                        type="number"
                                                        name="age"
                                                        value={profile.age || ''}
                                                        onChange={handleChange}
                                                        placeholder="Your age"
                                                        style={{
                                                            width: '100%',
                                                            padding: '12px',
                                                            borderRadius: '8px',
                                                            border: '2px solid var(--color-border)',
                                                            background: 'var(--color-input-bg)',
                                                            color: 'var(--color-text)',
                                                            fontSize: '1rem'
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <p style={{
                                                    fontSize: '1rem',
                                                    lineHeight: 1.5,
                                                    color: 'var(--color-text)',
                                                    marginBottom: '16px',
                                                    textAlign: 'center'
                                                }}>
                                                    {profile.bio || 'No bio yet. Click Edit Profile to add one!'}
                                                </p>

                                                <div style={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: '12px',
                                                    marginTop: '16px'
                                                }}>
                                                    {profile.occupation && (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            <Briefcase size={20} color="var(--color-text-muted)" />
                                                            <span style={{ color: 'var(--color-text)' }}>
                                                                {profile.occupation}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {profile.location && (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            <MapPin size={20} color="var(--color-text-muted)" />
                                                            <span style={{ color: 'var(--color-text)' }}>
                                                                Lives in <strong>{profile.location}</strong>
                                                            </span>
                                                        </div>
                                                    )}
                                                    {profile.age && (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            <Clock size={20} color="var(--color-text-muted)" />
                                                            <span style={{ color: 'var(--color-text)' }}>
                                                                <strong>{profile.age} years old</strong>
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                        <Gift size={20} color="var(--color-text-muted)" />
                                                        <span style={{ color: 'var(--color-text)' }}>
                                                            <strong>5 Freeshop Items</strong>
                                                        </span>
                                                    </div>
                                                </div>
                                            </>
                                        )}

                                        {!isEditing && (
                                            <Button variant="secondary" onClick={() => setIsEditing(true)} style={{
                                                width: '100%',
                                                marginTop: '16px',
                                                justifyContent: 'center',
                                                padding: '16px'
                                            }}>
                                                Edit Details
                                            </Button>
                                        )}
                                    </div>

                                    {/* Interests */}
                                    <div style={{
                                        background: 'var(--color-card-bg)',
                                        borderRadius: '12px',
                                        padding: '20px',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                        border: '1px solid var(--color-border)'
                                    }}>
                                        <h3 style={{
                                            fontSize: '1.25rem',
                                            fontWeight: '700',
                                            marginBottom: '16px',
                                            color: 'var(--color-text)'
                                        }}>
                                            Interests
                                        </h3>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                            {profile.interests.map((interest, index) => (
                                                <span key={index} style={{
                                                    background: 'rgba(255, 107, 53, 0.1)',
                                                    color: 'var(--color-primary)',
                                                    padding: '8px 16px',
                                                    borderRadius: '20px',
                                                    fontSize: '0.9rem',
                                                    fontWeight: '500'
                                                }}>
                                                    {interest}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Events */}
                                    <div style={{
                                        background: 'var(--color-card-bg)',
                                        borderRadius: '12px',
                                        padding: '20px',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                        border: '1px solid var(--color-border)'
                                    }}>
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            marginBottom: '16px'
                                        }}>
                                            <h3 style={{
                                                fontSize: '1.25rem',
                                                fontWeight: '700',
                                                color: 'var(--color-text)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px'
                                            }}>
                                                <Calendar size={20} /> Events
                                            </h3>
                                            <a href="#" style={{
                                                color: 'var(--color-primary)',
                                                fontSize: '0.9rem',
                                                fontWeight: '600'
                                            }}>
                                                See all
                                            </a>
                                        </div>
                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '12px'
                                        }}>
                                            {mockEvents.map(event => (
                                                <div key={event.id} style={{
                                                    display: 'flex',
                                                    gap: '12px',
                                                    alignItems: 'center',
                                                    cursor: 'pointer',
                                                    padding: '8px',
                                                    borderRadius: '8px',
                                                    transition: 'background 0.2s ease'
                                                }}
                                                    onMouseOver={(e) => e.currentTarget.style.background = '#f0f2f5'}
                                                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                                >
                                                    <img
                                                        src={event.image}
                                                        alt={event.title}
                                                        style={{
                                                            width: '60px',
                                                            height: '60px',
                                                            borderRadius: '8px',
                                                            objectFit: 'cover'
                                                        }}
                                                    />
                                                    <div style={{ flex: 1 }}>
                                                        <h4 style={{
                                                            fontSize: '1rem',
                                                            fontWeight: '600',
                                                            color: 'var(--color-text)',
                                                            marginBottom: '4px'
                                                        }}>
                                                            {event.title}
                                                        </h4>
                                                        <div style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '8px',
                                                            fontSize: '0.85rem'
                                                        }}>
                                                            <span style={{ color: 'var(--color-text-muted)' }}>{event.date}</span>
                                                            <span style={{
                                                                background: event.status === 'Attending' ? 'rgba(66, 153, 225, 0.1)' : 'rgba(72, 187, 120, 0.1)',
                                                                color: event.status === 'Attending' ? '#4299e1' : '#48bb78',
                                                                padding: '2px 8px',
                                                                borderRadius: '12px',
                                                                fontSize: '0.75rem',
                                                                fontWeight: '600'
                                                            }}>
                                                                {event.status}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column - Posts & Wishes */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {/* Create Post Widget */}
                                    <CreatePostWidget onPost={handleNewPost} />

                                    {/* Posts Feed */}
                                    <div style={{
                                        background: 'var(--color-card-bg)',
                                        borderRadius: '12px',
                                        padding: '20px',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                        border: '1px solid var(--color-border)'
                                    }}>
                                        <h3 style={{
                                            fontSize: '1.25rem',
                                            fontWeight: '700',
                                            marginBottom: '16px',
                                            color: 'var(--color-text)'
                                        }}>
                                            Posts
                                        </h3>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                            {Array.isArray(userPosts) && userPosts.length === 0 ? (
                                                <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '20px' }}>
                                                    No posts yet. Create your first wish!
                                                </p>
                                            ) : (
                                                Array.isArray(userPosts) && userPosts.map(post => {
                                                    if (!post) return null;

                                                    // Safe date formatting
                                                    let dateDisplay = 'Just now';
                                                    try {
                                                        if (post.created_at) {
                                                            dateDisplay = new Date(post.created_at).toLocaleDateString();
                                                        }
                                                    } catch (e) {
                                                        console.error('Date parsing error', e);
                                                    }

                                                    return (
                                                        <div key={post.id || Math.random()} style={{
                                                            background: 'var(--color-input-bg)',
                                                            borderRadius: '12px',
                                                            overflow: 'hidden',
                                                            transition: 'transform 0.2s ease',
                                                            cursor: 'pointer',
                                                            border: '1px solid var(--color-border)'
                                                        }}
                                                            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                                            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                                        >
                                                            {post.image_url && (
                                                                <div style={{ height: '200px', position: 'relative' }}>
                                                                    <img src={post.image_url} alt="Post" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                                    <div style={{
                                                                        position: 'absolute',
                                                                        top: '12px',
                                                                        right: '12px',
                                                                        background: 'rgba(0,0,0,0.6)',
                                                                        color: 'white',
                                                                        padding: '6px 12px',
                                                                        borderRadius: '12px',
                                                                        fontSize: '0.75rem',
                                                                        fontWeight: '600',
                                                                        textTransform: 'uppercase'
                                                                    }}>
                                                                        {post.type || 'Post'}
                                                                    </div>
                                                                </div>
                                                            )}
                                                            <div style={{ padding: '16px' }}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                                                                    <div>
                                                                        <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '4px', color: 'var(--color-text)' }}>
                                                                            {post.type === 'wish' ? 'I wish...' : post.type === 'poll' ? 'Poll' : post.type === 'quiz' ? 'Quiz' : 'Post'}
                                                                        </h4>
                                                                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                                                            {dateDisplay}
                                                                        </span>
                                                                    </div>
                                                                    <div style={{ position: 'relative' }}>
                                                                        <button
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                setActiveMenuPostId(activeMenuPostId === post.id ? null : post.id);
                                                                            }}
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
                                                                            onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-card-bg)'}
                                                                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                                                        >
                                                                            <MoreHorizontal size={20} />
                                                                        </button>
                                                                        {activeMenuPostId === post.id && (
                                                                            <div style={{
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
                                                                            }} onClick={(e) => e.stopPropagation()}>
                                                                                <button
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        handleDeletePost(post.id);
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
                                                                </div>

                                                                <p style={{ fontSize: '1rem', color: 'var(--color-text)', marginBottom: '12px', lineHeight: '1.5' }}>
                                                                    {post.content || ''}
                                                                </p>

                                                                {/* Poll/Quiz Options Display */}
                                                                {(post.type === 'poll' || post.type === 'quiz') && (Array.isArray(post.poll_options) || Array.isArray(post.quiz_options)) && (
                                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                                                                        {(post.poll_options || post.quiz_options).map((option, idx) => (
                                                                            <div key={idx} style={{
                                                                                padding: '8px 12px',
                                                                                background: 'var(--color-card-bg)',
                                                                                borderRadius: '8px',
                                                                                border: '1px solid var(--color-border)',
                                                                                fontSize: '0.9rem'
                                                                            }}>
                                                                                {typeof option === 'string' ? option : (option && option.text ? option.text : '')}
                                                                            </div>
