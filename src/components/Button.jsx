import React from 'react'

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
    const baseStyle = {
        padding: '12px 24px',
        borderRadius: '50px',
        fontWeight: '600',
        fontSize: '1rem',
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem'
    }

    const variants = {
        primary: {
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
            color: 'white',
            border: 'none'
        },
        secondary: {
            background: 'transparent',
            border: '2px solid var(--color-primary)',
            color: 'var(--color-primary)',
            boxShadow: 'none'
        },
        ghost: {
            background: 'transparent',
            border: 'none',
            color: 'var(--color-text)',
        }
    }

    return (
        <button
            className={className}
            style={{ ...baseStyle, ...variants[variant] }}
            onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)'
            }}
            onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
            }}
            {...props}
        >
            {children}
        </button>
    )
}

export default Button
