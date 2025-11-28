import React from 'react'
import { Heart, MapPin, Calendar } from 'lucide-react'

const features = [
    {
        icon: <Heart size={40} color="var(--color-primary)" />,
        title: "Meaningful Matches",
        description: "Connect with people who share your interests and values. No endless swiping."
    },
    {
        icon: <MapPin size={40} color="var(--color-secondary)" />,
        title: "Curated Venues",
        description: "Discover the best spots for your first date, rated by couples for ambiance."
    },
    {
        icon: <Calendar size={40} color="var(--color-accent)" />,
        title: "Seamless Planning",
        description: "Propose a time and place directly in the chat. No more back and forth."
    }
]

const Features = () => {
    return (
        <section className="features" style={{ padding: '100px 0', background: '#131320' }}>
            <div className="container">
                <h2 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '4rem', fontWeight: '700' }}>Why Handlles?</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                    {features.map((feature, index) => (
                        <div key={index} style={{
                            background: 'rgba(255, 255, 255, 0.03)',
                            padding: '3rem 2rem',
                            borderRadius: '24px',
                            textAlign: 'center',
                            transition: 'transform 0.3s ease, background 0.3s ease',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                            cursor: 'default'
                        }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = 'translateY(-10px)'
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)'
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'
                            }}
                        >
                            <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'center' }}>{feature.icon}</div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{feature.title}</h3>
                            <p style={{ color: '#a0a0b0', lineHeight: 1.6 }}>{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Features
