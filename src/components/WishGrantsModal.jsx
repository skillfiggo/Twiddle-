import React, { useState, useEffect } from 'react'
import { X, User, Check, XCircle } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../contexts/AuthContext'

const WishGrantsModal = ({ isOpen, onClose, postId }) => {
    const { user } = useAuth()
    const [grants, setGrants] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (isOpen && postId) {
            fetchGrants()
        }
    }, [isOpen, postId])

    const fetchGrants = async () => {
        setLoading(true)

        const { data, error } = await supabase
            .from('wish_grants')
            .select(`
                *,
                granter:granter_id (
                    id,
                    name,
                    avatar_url
                )
            `)
            .eq('post_id', postId)
            .eq('owner_id', user.id)
            .order('created_at', { ascending: false })

        if (error) {
            console.error('Error fetching grants:', error)
        } else {
            setGrants(data || [])
        }

        setLoading(false)
    }

    const handleAccept = async (grantId, granterId) => {
        try {
            // 1. Accept this grant
            const { error: acceptError } = await supabase
                .from('wish_grants')
                .update({ status: 'accepted' })
                .eq('id', grantId)

            if (acceptError) throw acceptError

            // 2. Reject all other pending grants for this post
            const { error: rejectError } = await supabase
                .from('wish_grants')
                .update({ status: 'rejected' })
                .eq('post_id', postId)
                .eq('status', 'pending')
                .neq('id', grantId)

            if (rejectError) throw rejectError

            // 3. Send notification to accepted granter
            await supabase
                .from('notifications')
                .insert({
                    user_id: granterId,
                    type: 'grant_accepted',
                    title: 'Your Grant Was Accepted! 🎉',
                    message: 'The wish owner accepted your grant! You can now connect with them.',
                    link: `/profile`
                })

            // 4. Send rejections to others (optional - can be done in background)
            const rejectedGrants = grants.filter(g => g.id !== grantId && g.status === 'pending')
            for (const grant of rejectedGrants) {
                await supabase
                    .from('notifications')
                    .insert({
                        user_id: grant.granter_id,
                        type: 'grant_rejected',
                        title: 'Grant Not Selected',
                        message: 'The wish owner selected another grant for their wish.',
                        link: null
                    })
            }

            alert('Grant accepted! Other grant offers have been declined.')
            onClose()

        } catch (error) {
            console.error('Error accepting grant:', error)
            alert('Failed to accept grant. Please try again.')
        }
    }

    const handleReject = async (grantId, granterId) => {
        try {
            const { error } = await supabase
                .from('wish_grants')
                .update({ status: 'rejected' })
                .eq('id', grantId)

            if (error) throw error

            // Notify the granter
            await supabase
                .from('notifications')
                .insert({
                    user_id: granterId,
                    type: 'grant_rejected',
                    title: 'Grant Declined',
                    message: 'The wish owner declined your grant offer.',
                    link: null
                })

            setGrants(prev => prev.map(g =>
                g.id === grantId ? { ...g, status: 'rejected' } : g
            ))

        } catch (error) {
            console.error('Error rejecting grant:', error)
            alert('Failed to reject grant. Please try again.')
        }
    }

    const getAvatarUrl = (granter) => {
        if (granter?.avatar_url) return granter.avatar_url
        const name = granter?.name || 'User'
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=ff6b35&color=fff&size=80&bold=true`
    }

    if (!isOpen) return null

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            backdropFilter: 'blur(4px)'
        }} onClick={onClose}>
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: 'var(--color-card-bg)',
                    borderRadius: '16px',
                    padding: '24px',
                    maxWidth: '500px',
                    width: '90%',
                    maxHeight: '80vh',
                    overflowY: 'auto',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
                    border: '1px solid var(--color-border)'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-text)', margin: 0 }}>
                        Grant Offers
                    </h2>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '8px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <X size={24} color="var(--color-text-muted)" />
                    </button>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-muted)' }}>
                        Loading grants...
                    </div>
                ) : grants.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-muted)' }}>
                        No grant offers yet
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {grants.map(grant => (
                            <div key={grant.id} style={{
                                padding: '16px',
                                border: '1px solid var(--color-border)',
                                borderRadius: '12px',
                                background: grant.status === 'accepted' ? '#f0fdf4' : grant.status === 'rejected' ? '#fef2f2' : 'transparent'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                    <img
                                        src={getAvatarUrl(grant.granter)}
                                        alt={grant.granter?.name}
                                        style={{
                                            width: '48px',
                                            height: '48px',
                                            borderRadius: '50%',
                                            objectFit: 'cover'
                                        }}
                                    />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: '600', color: 'var(--color-text)' }}>
                                            {grant.granter?.name || 'Anonymous'}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                            Offered {grant.coins_spent} coins
                                        </div>
                                    </div>
                                    {grant.status === 'accepted' && (
                                        <span style={{ color: '#16a34a', fontSize: '0.85rem', fontWeight: '600' }}>
                                            ✓ Accepted
                                        </span>
                                    )}
                                    {grant.status === 'rejected' && (
                                        <span style={{ color: '#dc2626', fontSize: '0.85rem', fontWeight: '600' }}>
                                            ✗ Declined
                                        </span>
                                    )}
                                </div>

                                {grant.status === 'pending' && (
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button
                                            onClick={() => handleAccept(grant.id, grant.granter_id)}
                                            style={{
                                                flex: 1,
                                                padding: '10px',
                                                background: '#16a34a',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                fontWeight: '600',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px'
                                            }}
                                        >
                                            <Check size={16} /> Accept
                                        </button>
                                        <button
                                            onClick={() => handleReject(grant.id, grant.granter_id)}
                                            style={{
                                                flex: 1,
                                                padding: '10px',
                                                background: 'transparent',
                                                color: '#dc2626',
                                                border: '1px solid #dc2626',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                fontWeight: '600',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px'
                                            }}
                                        >
                                            <XCircle size={16} /> Decline
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default WishGrantsModal
