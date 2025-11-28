import React from 'react'
import Button from './Button'
import { Link } from 'react-router-dom'

const Hero = () => {
    return (
        <header className="hero" style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            background: 'radial-gradient(circle at center, #2a1b3d 0%, #0f0f1a 70%)',
            paddingTop: '80px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background elements */}
            <div style={{
                position: 'absolute',
                top: '20%',
                left: '10%',
                width: '300px',
                height: '300px',
                background: 'var(--color-primary)',
                filter: 'blur(150px)',
                opacity: 0.2,
                borderRadius: '50%'
            }} />
            <div style={{
                position: 'absolute',
                bottom: '10%',
                right: '10%',
                width: '400px',
                height: '400px',
                background: 'var(--color-secondary)',
                filter: 'blur(150px)',
                opacity: 0.2,
                borderRadius: '50%'
            }} />

            <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                <h1 style={{
                    fontSize: 'clamp(3rem, 8vw, 5rem)',
                    fontWeight: '800',
                    marginBottom: '1.5rem',
                    background: 'linear-gradient(to right, #fff, #c77dff)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    lineHeight: 1.1,
                    letterSpacing: '-0.02em'
                }}>
                    More Than Just a Match.<br />
                    <span style={{
                        background: 'linear-gradient(to right, var(--color-primary), var(--color-secondary))',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}>Go on a Date.</span>
                </h1>
                <p style={{
                    fontSize: 'clamp(1.1rem, 2vw, 1.25rem)',
                    color: '#a0a0b0',
                    maxWidth: '600px',
                    margin: '0 auto 2.5rem',
                    lineHeight: 1.6
                }}>
                    Experience meaningful connections. Plan real dates, discover exciting venues, and meet people who actually want to meet.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link to="/discover">
                        <Button variant="primary" style={{ padding: '16px 40px', fontSize: '1.1rem' }}>Start Dating</Button>
                    </Link>
                    <Link to="/date-planner">
                        <Button variant="secondary" style={{ padding: '16px 40px', fontSize: '1.1rem' }}>Plan a Date</Button>
                    </Link>
                </div>
            </div>
        </header>
    )
}

export default Hero
