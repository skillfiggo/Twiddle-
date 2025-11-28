import React from 'react'
import { ExternalLink, Circle } from 'lucide-react'
import { Link } from 'react-router-dom'

const mockAds = [
    {
        id: 1,
        title: 'Date Night at The Ritz',
        image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
        link: '#'
    },
    {
        id: 2,
        title: 'Premium Matchmaking',
        image: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
        link: '#'
    }
]

const mockContacts = [
    { id: 1, name: 'Sarah', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80', online: true },
    { id: 2, name: 'Mike', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80', online: true },
    { id: 3, name: 'Jessica', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80', online: false },
    { id: 4, name: 'David', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=150&q=80', online: true },
]

const AdsWidget = () => {
    return (
        <div className="ads-widget" style={{
            height: 'fit-content',
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem'
        }}>
            {/* Sponsored Section */}
            <div style={{
                background: 'var(--color-card-bg)',
                backdropFilter: 'blur(10px)',
                borderRadius: '20px',
                padding: '20px',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-card)'
            }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    Sponsored
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {mockAds.map(ad => (
                        <div key={ad.id} style={{ cursor: 'pointer', group: 'hover' }}>
                            <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', marginBottom: '0.5rem' }}>
                                <img src={ad.image} alt={ad.title} style={{ width: '100%', height: '120px', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                />
                                <div style={{
                                    position: 'absolute',
                                    top: '8px',
                                    right: '8px',
                                    background: 'rgba(0,0,0,0.6)',
                                    padding: '4px',
                                    borderRadius: '50%'
                                }}>
                                    <ExternalLink size={12} color="white" />
                                </div>
                            </div>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: '600' }}>{ad.title}</h4>
                            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>promoted.com</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Contacts Section */}
            <div style={{
                background: 'var(--color-card-bg)',
                backdropFilter: 'blur(10px)',
                borderRadius: '20px',
                padding: '20px',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-card)'
            }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    Contacts
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {mockContacts.map(contact => (
                        <Link key={contact.id} to="/messages" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', padding: '5px', borderRadius: '10px', transition: 'background 0.2s' }}
                                onMouseOver={(e) => e.currentTarget.style.background = '#f3f4f6'}
                                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <div style={{ position: 'relative' }}>
                                    <img src={contact.avatar} alt={contact.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                                    {contact.online && (
                                        <div style={{
                                            position: 'absolute',
                                            bottom: '0',
                                            right: '0',
                                            width: '12px',
                                            height: '12px',
                                            background: '#48bb78',
                                            borderRadius: '50%',
                                            border: '2px solid var(--color-card-bg)'
                                        }} />
                                    )}
                                </div>
                                <span style={{ fontSize: '0.95rem', fontWeight: '500' }}>{contact.name}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default AdsWidget
