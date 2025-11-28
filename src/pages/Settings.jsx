import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import { Lock, Mail, User, Bell, Eye, Globe, Trash2, Download, LogOut, Check } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabaseClient'

const Settings = () => {
    const { user } = useAuth()
    const [activeSection, setActiveSection] = useState('account')
    const [settings, setSettings] = useState({
        email: 'user@example.com',
        username: 'alex_johnson',
        emailNotifications: true,
        pushNotifications: true,
        messageNotifications: true,
        eventReminders: true,
        profileVisibility: 'public',
        showOnlineStatus: true,
        allowMessages: 'everyone',
        language: localStorage.getItem('app_language') || 'en'
    })
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })
    const [showSuccess, setShowSuccess] = useState(false)
    const [loading, setLoading] = useState(true)

    // Load user settings from Supabase
    useEffect(() => {
        const loadSettings = async () => {
            if (!user) return

            try {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('email, name, online_status_privacy')
                    .eq('id', user.id)
                    .single()

                if (error) throw error

                if (data) {
                    setSettings(prev => ({
                        ...prev,
                        email: data.email || prev.email,
                        username: data.name || prev.username,
                        showOnlineStatus: data.online_status_privacy === 'online'
                    }))
                }
            } catch (error) {
                console.error('Error loading settings:', error)
            } finally {
                setLoading(false)
            }
        }

        loadSettings()
    }, [user])

    const sections = [
        { id: 'account', label: 'Account', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'privacy', label: 'Privacy', icon: Eye },
        { id: 'preferences', label: 'Preferences', icon: Globe },
        { id: 'management', label: 'Account Management', icon: Trash2 }
    ]

    const handlePasswordChange = (e) => {
        e.preventDefault()
        // Mock password change - would call API in real app
        setShowSuccess(true)
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
        setTimeout(() => setShowSuccess(false), 3000)
    }

    const handleToggle = async (setting) => {
        const newValue = !settings[setting]
        setSettings({ ...settings, [setting]: newValue })

        // Save online status privacy to database
        if (setting === 'showOnlineStatus' && user) {
            try {
                const { error } = await supabase
                    .from('profiles')
                    .update({
                        online_status_privacy: newValue ? 'online' : 'invisible',
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', user.id)

                if (error) throw error

                setShowSuccess(true)
                setTimeout(() => setShowSuccess(false), 3000)
            } catch (error) {
                console.error('Error updating privacy setting:', error)
                // Revert the toggle on error
                setSettings({ ...settings, [setting]: !newValue })
                alert('Failed to update privacy setting. Please try again.')
            }
        }
    }

    const handleInputChange = (field, value) => {
        setSettings({ ...settings, [field]: value })

        // Save language preference to localStorage
        if (field === 'language') {
            localStorage.setItem('app_language', value)
            setShowSuccess(true)
            setTimeout(() => setShowSuccess(false), 3000)
        }
    }

    return (
        <>
            <Navbar />
            <div style={{ paddingTop: '70px', background: 'var(--color-bg)', minHeight: '100vh' }}>
                <div className="settings-container" style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    padding: '20px',
                    display: 'grid',
                    gridTemplateColumns: '250px 1fr',
                    gap: '30px',
                    alignItems: 'start'
                }}>
                    {/* Sidebar Menu */}
                    <aside className="settings-sidebar" style={{
                        background: 'var(--color-card-bg)',
                        borderRadius: '16px',
                        padding: '20px',
                        border: '1px solid var(--color-border)',
                        position: 'sticky',
                        top: '90px'
                    }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '20px', color: 'var(--color-text)' }}>
                            Settings
                        </h2>
                        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {sections.map(section => {
                                const Icon = section.icon
                                return (
                                    <button
                                        key={section.id}
                                        onClick={() => setActiveSection(section.id)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            padding: '12px 16px',
                                            borderRadius: '10px',
                                            border: 'none',
                                            background: activeSection === section.id ? 'var(--color-primary)' : 'transparent',
                                            color: activeSection === section.id ? 'white' : 'var(--color-text)',
                                            cursor: 'pointer',
                                            fontWeight: activeSection === section.id ? '600' : '500',
                                            transition: 'all 0.2s ease',
                                            textAlign: 'left',
                                            fontSize: '0.95rem'
                                        }}
                                    >
                                        <Icon size={18} />
                                        {section.label}
                                    </button>
                                )
                            })}
                        </nav>
                    </aside>

                    {/* Main Content */}
                    <main>
                        {showSuccess && (
                            <div style={{
                                background: '#48bb78',
                                color: 'white',
                                padding: '16px',
                                borderRadius: '12px',
                                marginBottom: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                animation: 'fadeIn 0.3s ease'
                            }}>
                                <Check size={20} />
                                Changes saved successfully!
                            </div>
                        )}

                        {/* Account Settings */}
                        {activeSection === 'account' && (
                            <div style={{
                                background: 'var(--color-card-bg)',
                                borderRadius: '16px',
                                padding: '30px',
                                border: '1px solid var(--color-border)'
                            }}>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px', color: 'var(--color-text)' }}>
                                    Account Settings
                                </h3>

                                {/* Email & Username */}
                                <div style={{ marginBottom: '30px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)' }}>
                                        <Mail size={16} style={{ display: 'inline', marginRight: '8px' }} />
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={settings.email}
                                        onChange={(e) => handleInputChange('email', e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            borderRadius: '10px',
                                            border: '1px solid var(--color-border)',
                                            background: 'var(--color-input-bg)',
                                            color: 'var(--color-text)',
                                            fontSize: '1rem'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '30px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)' }}>
                                        <User size={16} style={{ display: 'inline', marginRight: '8px' }} />
                                        Username
                                    </label>
                                    <input
                                        type="text"
                                        value={settings.username}
                                        onChange={(e) => handleInputChange('username', e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            borderRadius: '10px',
                                            border: '1px solid var(--color-border)',
                                            background: 'var(--color-input-bg)',
                                            color: 'var(--color-text)',
                                            fontSize: '1rem'
                                        }}
                                    />
                                </div>

                                {/* Change Password */}
                                <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '30px' }}>
                                    <h4 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '16px', color: 'var(--color-text)' }}>
                                        <Lock size={18} style={{ display: 'inline', marginRight: '8px' }} />
                                        Change Password
                                    </h4>
                                    <form onSubmit={handlePasswordChange}>
                                        <div style={{ marginBottom: '16px' }}>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)' }}>
                                                Current Password
                                            </label>
                                            <input
                                                type="password"
                                                value={passwordForm.currentPassword}
                                                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    borderRadius: '10px',
                                                    border: '1px solid var(--color-border)',
                                                    background: 'var(--color-input-bg)',
                                                    color: 'var(--color-text)',
                                                    fontSize: '1rem'
                                                }}
                                            />
                                        </div>
                                        <div style={{ marginBottom: '16px' }}>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)' }}>
                                                New Password
                                            </label>
                                            <input
                                                type="password"
                                                value={passwordForm.newPassword}
                                                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    borderRadius: '10px',
                                                    border: '1px solid var(--color-border)',
                                                    background: 'var(--color-input-bg)',
                                                    color: 'var(--color-text)',
                                                    fontSize: '1rem'
                                                }}
                                            />
                                        </div>
                                        <div style={{ marginBottom: '20px' }}>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)' }}>
                                                Confirm New Password
                                            </label>
                                            <input
                                                type="password"
                                                value={passwordForm.confirmPassword}
                                                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    borderRadius: '10px',
                                                    border: '1px solid var(--color-border)',
                                                    background: 'var(--color-input-bg)',
                                                    color: 'var(--color-text)',
                                                    fontSize: '1rem'
                                                }}
                                            />
                                        </div>
                                        <Button type="submit">Update Password</Button>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* Notifications */}
                        {activeSection === 'notifications' && (
                            <div style={{
                                background: 'var(--color-card-bg)',
                                borderRadius: '16px',
                                padding: '30px',
                                border: '1px solid var(--color-border)'
                            }}>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px', color: 'var(--color-text)' }}>
                                    Notification Preferences
                                </h3>
                                {[
                                    { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive updates via email' },
                                    { key: 'pushNotifications', label: 'Push Notifications', desc: 'Browser push notifications' },
                                    { key: 'messageNotifications', label: 'Message Notifications', desc: 'Get notified of new messages' },
                                    { key: 'eventReminders', label: 'Event Reminders', desc: 'Reminders for upcoming events' }
                                ].map(item => (
                                    <div key={item.key} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '16px 0',
                                        borderBottom: '1px solid var(--color-border)'
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: '600', color: 'var(--color-text)', marginBottom: '4px' }}>
                                                {item.label}
                                            </div>
                                            <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                                {item.desc}
                                            </div>
                                        </div>
                                        <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                                            <input
                                                type="checkbox"
                                                checked={settings[item.key]}
                                                onChange={() => handleToggle(item.key)}
                                                style={{ opacity: 0, width: 0, height: 0 }}
                                            />
                                            <span style={{
                                                position: 'absolute',
                                                cursor: 'pointer',
                                                top: 0,
                                                left: 0,
                                                right: 0,
                                                bottom: 0,
                                                background: settings[item.key] ? 'var(--color-primary)' : '#ccc',
                                                transition: '0.4s',
                                                borderRadius: '26px'
                                            }}>
                                                <span style={{
                                                    position: 'absolute',
                                                    content: '',
                                                    height: '20px',
                                                    width: '20px',
                                                    left: settings[item.key] ? '27px' : '3px',
                                                    bottom: '3px',
                                                    background: 'white',
                                                    transition: '0.4s',
                                                    borderRadius: '50%'
                                                }} />
                                            </span>
                                        </label>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Privacy */}
                        {activeSection === 'privacy' && (
                            <div style={{
                                background: 'var(--color-card-bg)',
                                borderRadius: '16px',
                                padding: '30px',
                                border: '1px solid var(--color-border)'
                            }}>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px', color: 'var(--color-text)' }}>
                                    Privacy Settings
                                </h3>

                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)' }}>
                                        Profile Visibility
                                    </label>
                                    <select
                                        value={settings.profileVisibility}
                                        onChange={(e) => handleInputChange('profileVisibility', e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            borderRadius: '10px',
                                            border: '1px solid var(--color-border)',
                                            background: 'var(--color-input-bg)',
                                            color: 'var(--color-text)',
                                            fontSize: '1rem'
                                        }}
                                    >
                                        <option value="public">Public</option>
                                        <option value="friends">Friends Only</option>
                                        <option value="private">Private</option>
                                    </select>
                                </div>

                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)' }}>
                                        Who Can Message You
                                    </label>
                                    <select
                                        value={settings.allowMessages}
                                        onChange={(e) => handleInputChange('allowMessages', e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            borderRadius: '10px',
                                            border: '1px solid var(--color-border)',
                                            background: 'var(--color-input-bg)',
                                            color: 'var(--color-text)',
                                            fontSize: '1rem'
                                        }}
                                    >
                                        <option value="everyone">Everyone</option>
                                        <option value="friends">Friends Only</option>
                                        <option value="none">Nobody</option>
                                    </select>
                                </div>

                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '16px 0'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: '600', color: 'var(--color-text)', marginBottom: '4px' }}>
                                            Show Online Status
                                        </div>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                            Let others see when you're online
                                        </div>
                                    </div>
                                    <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                                        <input
                                            type="checkbox"
                                            checked={settings.showOnlineStatus}
                                            onChange={() => handleToggle('showOnlineStatus')}
                                            style={{ opacity: 0, width: 0, height: 0 }}
                                        />
                                        <span style={{
                                            position: 'absolute',
                                            cursor: 'pointer',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            bottom: 0,
                                            background: settings.showOnlineStatus ? 'var(--color-primary)' : '#ccc',
                                            transition: '0.4s',
                                            borderRadius: '26px'
                                        }}>
                                            <span style={{
                                                position: 'absolute',
                                                content: '',
                                                height: '20px',
                                                width: '20px',
                                                left: settings.showOnlineStatus ? '27px' : '3px',
                                                bottom: '3px',
                                                background: 'white',
                                                transition: '0.4s',
                                                borderRadius: '50%'
                                            }} />
                                        </span>
                                    </label>
                                </div>
                            </div>
                        )}

                        {/* Preferences */}
                        {activeSection === 'preferences' && (
                            <div style={{
                                background: 'var(--color-card-bg)',
                                borderRadius: '16px',
                                padding: '30px',
                                border: '1px solid var(--color-border)'
                            }}>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px', color: 'var(--color-text)' }}>
                                    App Preferences
                                </h3>

                                <div style={{ marginBottom: '24px' }}>
                                    <p style={{ marginBottom: '12px', color: 'var(--color-text)' }}>
                                        <strong>Dark Mode:</strong> You can toggle dark mode from the profile menu in the navbar.
                                    </p>
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)' }}>
                                        Language
                                    </label>
                                    <select
                                        value={settings.language}
                                        onChange={(e) => handleInputChange('language', e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            borderRadius: '10px',
                                            border: '1px solid var(--color-border)',
                                            background: 'var(--color-input-bg)',
                                            color: 'var(--color-text)',
                                            fontSize: '1rem'
                                        }}
                                    >
                                        <option value="en">English</option>
                                        <option value="es">Español</option>
                                        <option value="fr">Français</option>
                                        <option value="de">Deutsch</option>
                                        <option value="pt">Português</option>
                                        <option value="it">Italiano</option>
                                        <option value="ja">日本語</option>
                                        <option value="zh">中文</option>
                                        <option value="ar">العربية</option>
                                    </select>
                                    <p style={{ marginTop: '12px', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                        Note: Full translation support coming soon. Currently saves your preference.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Account Management */}
                        {activeSection === 'management' && (
                            <div style={{
                                background: 'var(--color-card-bg)',
                                borderRadius: '16px',
                                padding: '30px',
                                border: '1px solid var(--color-border)'
                            }}>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px', color: 'var(--color-text)' }}>
                                    Account Management
                                </h3>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <Button variant="secondary" style={{ justifyContent: 'flex-start', gap: '12px' }}>
                                        <Download size={20} />
                                        Export My Data
                                    </Button>

                                    <Button variant="secondary" style={{ justifyContent: 'flex-start', gap: '12px' }}>
                                        <LogOut size={20} />
                                        Logout
                                    </Button>

                                    <div style={{ marginTop: '20px', padding: '20px', background: 'rgba(220, 38, 38, 0.1)', borderRadius: '12px', border: '1px solid rgba(220, 38, 38, 0.3)' }}>
                                        <h4 style={{ color: '#dc2626', fontWeight: '700', marginBottom: '12px' }}>
                                            Danger Zone
                                        </h4>
                                        <p style={{ color: 'var(--color-text-muted)', marginBottom: '16px', fontSize: '0.9rem' }}>
                                            Once you delete your account, there is no going back. Please be certain.
                                        </p>
                                        <button style={{
                                            padding: '10px 20px',
                                            borderRadius: '10px',
                                            border: '1px solid #dc2626',
                                            background: 'transparent',
                                            color: '#dc2626',
                                            cursor: 'pointer',
                                            fontWeight: '600',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px'
                                        }}>
                                            <Trash2 size={18} />
                                            Delete Account
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </>
    )
}

export default Settings
