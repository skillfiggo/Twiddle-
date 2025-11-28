import React, { useState, useEffect } from 'react'
import { isUserOnline } from '../services/api/presence'

/**
 * OnlineIndicator - A small green dot that appears on avatars when users are online
 * @param {string} userId - The user's ID to check online status
 * @param {number} size - Size of the indicator dot (default: 12px)
 * @param {string} position - Position relative to container: 'top-right', 'bottom-right' (default: 'bottom-right')
 */
const OnlineIndicator = ({ userId, size = 12, position = 'bottom-right' }) => {
    const [isOnline, setIsOnline] = useState(false)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!userId) return

        const checkStatus = async () => {
            try {
                const online = await isUserOnline(userId)
                setIsOnline(online)
            } catch (error) {
                console.error('Error checking online status:', error)
            } finally {
                setLoading(false)
            }
        }

        checkStatus()

        // Refresh status every 2 minutes
        const interval = setInterval(checkStatus, 120000)

        return () => clearInterval(interval)
    }, [userId])

    if (loading || !isOnline) return null

    const positionStyles = {
        'top-right': { top: '0', right: '0' },
        'bottom-right': { bottom: '0', right: '0' },
        'top-left': { top: '0', left: '0' },
        'bottom-left': { bottom: '0', left: '0' }
    }

    return (
        <span
            style={{
                position: 'absolute',
                width: `${size}px`,
                height: `${size}px`,
                backgroundColor: '#10b981', // Green-500
                border: '2px solid white',
                borderRadius: '50%',
                ...positionStyles[position],
                zIndex: 10,
                boxShadow: '0 0 4px rgba(0,0,0,0.2)'
            }}
            title="Online"
        />
    )
}

export default OnlineIndicator
