import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Heart, Search, Calendar, User, Gift, MessageCircle, Coins } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabaseClient'
import NotificationBell from './NotificationBell'

const Navbar = ({ starCredits = 0 }) => {
    const navigate = useNavigate()
    const { user, signOut } = useAuth()
    const [isProfileOpen, setIsProfileOpen] = React.useState(false)
    const [profile, setProfile] = React.useState(null)
    const [isDarkMode, setIsDarkMode] = React.useState(() => {
        const savedTheme = localStorage.getItem('theme')
        return savedTheme === 'dark'
    })
    const dropdownRef = React.useRef(null)

    // Fetch user profile
    React.useEffect(() => {
        const fetchProfile = async () => {
            if (!user) return

            try {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single()

                if (error) throw error
                setProfile(data)
            } catch (error) {
                console.error('Error fetching profile:', error)
            }
        }

        fetchProfile()
    }, [user])

    // Apply theme
    React.useEffect(() => {
        if (isDarkMode) {
            document.documentElement.setAttribute('data-theme', 'dark')
            localStorage.setItem('theme', 'dark')
        } else {
            document.documentElement.removeAttribute('data-theme')
            localStorage.setItem('theme', 'light')
        }
    }, [isDarkMode])

    // Close dropdown when clicking outside
    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsProfileOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const handleLogout = async () => {
        try {
            await signOut()
            navigate('/login')
        } catch (error) {
            console.error('Error logging out:', error)
        }
    }


    const navItems = [
        { path: '/', icon: <Heart size={24} />, label: 'Home' },
        { path: '/discover', icon: <Search size={24} />, label: 'Discover' },
        { path: '/freeshop', icon: <Gift size={24} />, label: 'Freeshop' },
        { path: '/date-planner', icon: <Calendar size={24} />, label: 'Plan' },
    ]

    const profileMenuItems = [
        { label: 'Profile', path: '/profile' },
        { label: 'Settings', path: '/settings' },
        { label: 'Joined Events', path: '/events' },
        { label: isDarkMode ? 'Light Mode' : 'Dark Mode', action: () => setIsDarkMode(!isDarkMode) },
        { label: `${profile?.coins || 1000} Coins`, path: '/wallet', highlight: true, icon: <Coins size={16} style={{ marginRight: '6px' }} /> },
        { label: 'Logout', action: handleLogout, color: 'red' }
    ]

    // Get avatar URL with fallback
    const getAvatarUrl = () => {
        if (profile?.avatar_url) return profile.avatar_url
        const name = profile?.name || 'User'
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=ff6b35&color=fff&size=80&bold=true`
    }

    return (
        <nav className="navbar" style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 1000,
            background: 'var(--color-navbar-bg)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid var(--color-border)',
            boxShadow: '0 4px 30px rgba(0,0,0,0.05)'
        }}>
            <div className="container" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: '70px',
                maxWidth: '600px',
                margin: '0 auto'
            }}>
                <div style={{ display: 'flex', flex: 1, justifyContent: 'space-evenly' }}>
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            style={({ isActive }) => ({
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                textDecoration: 'none',
                                transition: 'all 0.3s ease',
                                position: 'relative',
                                padding: '10px'
                            })}
                        >
                            {({ isActive }) => (
                                <>
                                    <div style={{
                                        transform: isActive ? 'scale(1.1)' : 'scale(1)',
                                        transition: 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                        filter: isActive ? 'drop-shadow(0 0 8px rgba(255, 77, 109, 0.5))' : 'none'
                                    }}>
                                        {item.icon}
                                    </div>
                                    {isActive && (
                                        <div style={{
                                            position: 'absolute',
                                            bottom: '5px',
                                            width: '4px',
                                            height: '4px',
                                            borderRadius: '50%',
                                            background: 'var(--color-primary)',
                                            transition: 'all 0.2s ease'
                                        }} />
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>

                {/* Notification Bell */}
                <NotificationBell />

                {/* Profile Trigger */}
                <div
                    ref={dropdownRef}
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    style={{
                        padding: '10px',
                        cursor: 'pointer',
                        position: 'relative',
                        marginLeft: '10px'
                    }}
                >
                    <img
                        src={getAvatarUrl()}
                        alt="Profile"
                        style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '2px solid var(--color-border)',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'}
                        onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--color-border)'}
                    />

                    {isProfileOpen && (
                        <div style={{
                            position: 'absolute',
                            top: '60px',
                            right: '0',
                            width: '220px',
                            background: 'var(--color-card-bg)',
                            borderRadius: '16px',
                            boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                            border: '1px solid var(--color-border)',
                            padding: '8px',
                            overflow: 'hidden',
                            animation: 'fadeIn 0.2s ease',
                            zIndex: 1001
                        }}>
                            {profileMenuItems.map((item, index) => (
                                <div
                                    key={index}
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setIsProfileOpen(false)
                                        if (item.action) {
                                            item.action()
                                        } else if (item.path) {
                                            navigate(item.path)
                                        }
                                    }}
                                    style={{
                                        padding: '12px 16px',
                                        fontSize: '0.9rem',
                                        color: item.color || (item.highlight ? 'var(--color-primary)' : 'var(--color-text)'),
                                        fontWeight: item.highlight ? '600' : '500',
                                        cursor: 'pointer',
                                        borderRadius: '8px',
                                        transition: 'background 0.2s',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.background = '#f3f4f6'}
                                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                    {item.icon}
                                    {item.label}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </nav>
    )
}

export default Navbar
