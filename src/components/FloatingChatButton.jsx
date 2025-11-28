import React from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'

const FloatingChatButton = () => {
    const navigate = useNavigate()

    return (
        <button
            onClick={() => navigate('/messages')}
            style={{
                position: 'fixed',
                bottom: '24px',
                right: '24px',
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                border: 'none',
                boxShadow: '0 8px 24px rgba(255, 107, 53, 0.4)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 999,
                transition: 'all 0.3s ease',
                animation: 'pulse 2s infinite'
            }}
            onMouseOver={(e) => {
                e.currentTarget.style.transform = 'scale(1.1)'
                e.currentTarget.style.boxShadow = '0 12px 32px rgba(255, 107, 53, 0.5)'
            }}
            onMouseOut={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(255, 107, 53, 0.4)'
            }}
        >
            <MessageCircle size={28} color="white" fill="white" />

            <style>{`
                @keyframes pulse {
                    0%, 100% {
                        box-shadow: 0 8px 24px rgba(255, 107, 53, 0.4);
                    }
                    50% {
                        box-shadow: 0 8px 32px rgba(255, 107, 53, 0.6);
                    }
                }
            `}</style>
        </button>
    )
}

export default FloatingChatButton
