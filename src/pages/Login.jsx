import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Button from '../components/Button'
import { Heart, Mail, Lock, Eye, EyeOff } from 'lucide-react'

const Login = () => {
    const navigate = useNavigate()
    const { signIn, signUp } = useAuth()
    const [showPassword, setShowPassword] = useState(false)
    const [isSignUp, setIsSignUp] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: ''
    })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            if (isSignUp) {
                await signUp(formData.email, formData.password, formData.name)
                alert('Account created! Please check your email to confirm.')
            } else {
                await signIn(formData.email, formData.password)
                navigate('/')
            }
        } catch (err) {
            setError(err.message || 'An error occurred')
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            minHeight: '100vh',
            background: 'var(--color-bg)'
        }} className="login-container">
            {/* Left Column - Branding */}
            <div className="login-branding" style={{
                background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '60px',
                color: 'white',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Decorative elements */}
                <div style={{
                    position: 'absolute',
                    top: '-100px',
                    right: '-100px',
                    width: '300px',
                    height: '300px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.1)',
                    filter: 'blur(60px)'
                }} />
                <div style={{
                    position: 'absolute',
                    bottom: '-50px',
                    left: '-50px',
                    width: '200px',
                    height: '200px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.1)',
                    filter: 'blur(40px)'
                }} />

                <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                    <div style={{ marginBottom: '30px' }}>
                        <Heart size={80} fill="white" />
                    </div>
                    <h1 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '20px', lineHeight: 1.2 }}>
                        Welcome to<br />Handles
                    </h1>
                    <p style={{ fontSize: '1.2rem', opacity: 0.9, maxWidth: '500px', lineHeight: 1.6 }}>
                        Connect with others, plan meaningful dates, share freely, and build authentic relationships.
                    </p>
                    <div style={{
                        marginTop: '40px',
                        display: 'flex',
                        gap: '30px',
                        justifyContent: 'center',
                        flexWrap: 'wrap'
                    }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', fontWeight: '700' }}>10K+</div>
                            <div style={{ opacity: 0.8, fontSize: '0.9rem' }}>Active Users</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', fontWeight: '700' }}>5K+</div>
                            <div style={{ opacity: 0.8, fontSize: '0.9rem' }}>Dates Planned</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', fontWeight: '700' }}>2K+</div>
                            <div style={{ opacity: 0.8, fontSize: '0.9rem' }}>Items Shared</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Column - Login Form */}
            <div className="login-form-container" style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '60px 40px',
                background: 'var(--color-bg)'
            }}>
                <div style={{ width: '100%', maxWidth: '450px' }}>
                    <div style={{ marginBottom: '40px' }}>
                        <h2 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '10px', color: 'var(--color-text)' }}>
                            {isSignUp ? 'Create Account' : 'Welcome Back'}
                        </h2>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem' }}>
                            {isSignUp ? 'Sign up to get started' : 'Sign in to your account'}
                        </p>
                    </div>

                    {/* Credentials Warning */}
                    {(import.meta.env.VITE_SUPABASE_URL?.includes('your-project-id') || !import.meta.env.VITE_SUPABASE_URL) && (
                        <div style={{
                            padding: '16px',
                            marginBottom: '24px',
                            borderRadius: '12px',
                            background: '#fff3cd',
                            border: '1px solid #ffeeba',
                            color: '#856404',
                            fontSize: '0.9rem',
                            lineHeight: '1.5'
                        }}>
                            <strong>⚠️ Setup Required</strong><br />
                            Please update your <code>.env</code> file with your Supabase credentials to enable login.<br />
                            <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>See SUPABASE_SETUP.md for instructions.</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {isSignUp && (
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)' }}>
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your name"
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '14px 16px',
                                        borderRadius: '12px',
                                        border: '2px solid var(--color-border)',
                                        background: 'var(--color-input-bg)',
                                        color: 'var(--color-text)',
                                        fontSize: '1rem',
                                        transition: 'all 0.2s ease',
                                        outline: 'none'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                                    onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
                                />
                            </div>
                        )}

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)' }}>
                                <Mail size={16} style={{ display: 'inline', marginRight: '8px' }} />
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                required
                                style={{
                                    width: '100%',
                                    padding: '14px 16px',
                                    borderRadius: '12px',
                                    border: '2px solid var(--color-border)',
                                    background: 'var(--color-input-bg)',
                                    color: 'var(--color-text)',
                                    fontSize: '1rem',
                                    transition: 'all 0.2s ease',
                                    outline: 'none'
                                }}
                                onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                                onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: 'var(--color-text)' }}>
                                <Lock size={16} style={{ display: 'inline', marginRight: '8px' }} />
                                Password
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '14px 16px',
                                        paddingRight: '50px',
                                        borderRadius: '12px',
                                        border: '2px solid var(--color-border)',
                                        background: 'var(--color-input-bg)',
                                        color: 'var(--color-text)',
                                        fontSize: '1rem',
                                        transition: 'all 0.2s ease',
                                        outline: 'none'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                                    onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute',
                                        right: '16px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'transparent',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: 'var(--color-text-muted)',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        {!isSignUp && (
                            <div style={{ textAlign: 'right' }}>
                                <a href="#" style={{ color: 'var(--color-primary)', fontSize: '0.9rem', fontWeight: '600', textDecoration: 'none' }}>
                                    Forgot Password?
                                </a>
                            </div>
                        )}

                        {error && (
                            <div style={{
                                padding: '12px 16px',
                                borderRadius: '10px',
                                background: 'rgba(220, 38, 38, 0.1)',
                                border: '1px solid rgba(220, 38, 38, 0.3)',
                                color: '#dc2626',
                                fontSize: '0.9rem'
                            }}>
                                {error}
                            </div>
                        )}

                        <Button type="submit" disabled={loading} style={{ width: '100%', padding: '14px', fontSize: '1rem', marginTop: '10px', opacity: loading ? 0.7 : 1 }}>
                            {loading ? 'Loading...' : (isSignUp ? 'Create Account' : 'Sign In')}
                        </Button>
                    </form>

                    <div style={{ marginTop: '30px', textAlign: 'center' }}>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                            <button
                                onClick={() => setIsSignUp(!isSignUp)}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--color-primary)',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    fontSize: '0.95rem'
                                }}
                            >
                                {isSignUp ? 'Sign In' : 'Sign Up'}
                            </button>
                        </p>
                    </div>

                    <div style={{
                        marginTop: '40px',
                        paddingTop: '30px',
                        borderTop: '1px solid var(--color-border)',
                        textAlign: 'center'
                    }}>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '15px' }}>
                            Or continue with
                        </p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button style={{
                                flex: 1,
                                padding: '12px',
                                borderRadius: '10px',
                                border: '2px solid var(--color-border)',
                                background: 'var(--color-card-bg)',
                                cursor: 'pointer',
                                fontWeight: '600',
                                color: 'var(--color-text)',
                                transition: 'all 0.2s ease'
                            }}>
                                Google
                            </button>
                            <button style={{
                                flex: 1,
                                padding: '12px',
                                borderRadius: '10px',
                                border: '2px solid var(--color-border)',
                                background: 'var(--color-card-bg)',
                                cursor: 'pointer',
                                fontWeight: '600',
                                color: 'var(--color-text)',
                                transition: 'all 0.2s ease'
                            }}>
                                Facebook
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login
