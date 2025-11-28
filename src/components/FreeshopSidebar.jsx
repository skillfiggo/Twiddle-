import React from 'react'
import { Search, Plus, Tag } from 'lucide-react'
import Button from './Button'

const FreeshopSidebar = ({ onPostClick, onSearch, selectedCategory, onCategorySelect }) => {
    const categories = [
        'All',
        'Furniture',
        'Electronics',
        'Clothing',
        'Books',
        'Plants',
        'Tickets',
        'Other'
    ]

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Post Item Widget */}
            <div style={{
                background: 'var(--color-card-bg)',
                borderRadius: '20px',
                padding: '20px',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-card)',
                textAlign: 'center'
            }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Have something to give?</h3>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                    One man's trash is another man's treasure. Dash it out!
                </p>
                <Button onClick={onPostClick} style={{ width: '100%', justifyContent: 'center', padding: '14px 24px' }}>
                    <Plus size={20} /> Post Free Item
                </Button>
            </div>

            {/* Search & Categories Widget */}
            <div style={{
                background: 'var(--color-card-bg)',
                borderRadius: '20px',
                padding: '20px',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-card)'
            }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1rem' }}>Find Treasures</h3>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: '#f3f4f6',
                    borderRadius: '10px',
                    padding: '10px',
                    marginBottom: '1.5rem'
                }}>
                    <Search size={18} style={{ color: 'var(--color-text-muted)', marginRight: '10px' }} />
                    <input
                        type="text"
                        placeholder="Search items..."
                        onChange={(e) => onSearch(e.target.value)}
                        style={{
                            border: 'none',
                            background: 'transparent',
                            outline: 'none',
                            width: '100%',
                            color: 'var(--color-text)'
                        }}
                    />
                </div>

                <div>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Categories</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {categories.map(category => (
                            <div
                                key={category}
                                onClick={() => onCategorySelect(category)}
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    background: selectedCategory === category ? 'rgba(255, 107, 53, 0.1)' : 'transparent',
                                    color: selectedCategory === category ? 'var(--color-primary)' : 'var(--color-text)',
                                    fontWeight: selectedCategory === category ? '600' : '500',
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseOver={(e) => {
                                    if (selectedCategory !== category) e.currentTarget.style.background = '#f9fafb'
                                }}
                                onMouseOut={(e) => {
                                    if (selectedCategory !== category) e.currentTarget.style.background = 'transparent'
                                }}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    {category === 'All' ? <Tag size={16} /> : null}
                                    {category}
                                </span>
                                {selectedCategory === category && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-primary)' }} />}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default FreeshopSidebar
