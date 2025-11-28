import { supabase } from '../../lib/supabaseClient'

/**
 * Update user's last_seen timestamp
 * Only updates if user's privacy setting allows it (online_status_privacy = 'online')
 */
export const updateLastSeen = async (userId) => {
    if (!userId) return

    try {
        // First check if user allows online status tracking
        const { data: profile } = await supabase
            .from('profiles')
            .select('online_status_privacy')
            .eq('id', userId)
            .single()

        // Only update if user allows it
        if (profile && profile.online_status_privacy === 'online') {
            const { error } = await supabase
                .from('profiles')
                .update({ last_seen: new Date().toISOString() })
                .eq('id', userId)

            if (error) throw error
        }
    } catch (error) {
        console.error('Error updating last seen:', error)
    }
}

/**
 * Check if a user is currently online
 * A user is considered online if:
 * - Their last_seen is within the last 5 minutes
 * - Their privacy setting is 'online'
 */
export const isUserOnline = async (userId) => {
    if (!userId) return false

    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('last_seen, online_status_privacy')
            .eq('id', userId)
            .single()

        if (error) throw error

        if (!data || data.online_status_privacy !== 'online') {
            return false
        }

        const lastSeen = new Date(data.last_seen)
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)

        return lastSeen > fiveMinutesAgo
    } catch (error) {
        console.error('Error checking online status:', error)
        return false
    }
}

/**
 * Get list of currently online users
 * Returns users who have been active in the last 5 minutes and have privacy set to 'online'
 */
export const getOnlineUsers = async () => {
    try {
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()

        const { data, error } = await supabase
            .from('profiles')
            .select('id, name, avatar_url, last_seen')
            .eq('online_status_privacy', 'online')
            .gte('last_seen', fiveMinutesAgo)

        if (error) throw error

        return data || []
    } catch (error) {
        console.error('Error fetching online users:', error)
        return []
    }
}
