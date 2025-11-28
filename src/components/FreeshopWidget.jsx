import React from 'react'
import { ShoppingBag, MapPin, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'

const mockItems = [
    {
        id: 1,
        title: 'Vintage Camera',
        price: 'Free',
        location: 'Brooklyn',
        image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80'
    },
    {
        id: 2,
        title: 'Coffee Table',
        price: '$20',
        location: 'Harlem',
        image: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80'
    },
    {
        id: 3,
        title: 'Succulent Plant',
        price: 'Free',
        location: 'Queens',
        image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80'
    }
]

const FreeshopWidget = () => {
    return (
        <div className="freeshop-widget" style={{
            background: 'var(--color-card-bg)',
            backdropFilter: 'blur(10px)',
            borderRadius: '20px',
            padding: '20px',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-card)',
            height: 'fit-content',
            marginTop: '2rem'
        }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShoppingBag size={20} color="var(--color-primary)" />
                Freeshop Finds
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {mockItems.map(item => (
                    <div key={item.id} style={{
                        display: 'flex',
                        gap: '1rem',
                        cursor: 'pointer',
                        transition: 'transform 0.2s ease'
                    }}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'translateX(5px)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                    >
                        <img src={item.image} alt={item.title} style={{
                            width: '60px',
                            height: '60px',
                            borderRadius: '12px',
                            objectFit: 'cover'
                        }} />
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '0.25rem', lineHeight: '1.2' }}>{item.title}</h4>
                                <span style={{
                                    fontSize: '0.75rem',
                                    fontWeight: '700',
                                    padding: '2px 8px',
                                    borderRadius: '10px',
                                    background: item.price === 'Free' ? 'rgba(72, 187, 120, 0.1)' : 'rgba(255, 107, 53, 0.1)',
                                    color: item.price === 'Free' ? '#48bb78' : 'var(--color-primary)',
                                    whiteSpace: 'nowrap',
                                    marginLeft: '0.5rem'
                                }}>
                                    {item.price}
                                </span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                                <MapPin size={12} />
                                {item.location}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <Link to="/freeshop" style={{ textDecoration: 'none' }}>
                <button style={{
                    width: '100%',
                    marginTop: '1.5rem',
                    padding: '10px',
                    background: '#f3f4f6',
                    border: 'none',
                    borderRadius: '12px',
                    color: 'var(--color-text-muted)',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'all 0.2s ease'
                }}
                    onMouseOver={(e) => {
                        e.currentTarget.style.background = '#e5e7eb'
                        e.currentTarget.style.color = 'var(--color-text)'
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.background = '#f3f4f6'
                        e.currentTarget.style.color = 'var(--color-text-muted)'
                    }}
                >
                    View All Items <ExternalLink size={14} />
                </button>
            </Link>
        </div>
    )
}

export default FreeshopWidget
