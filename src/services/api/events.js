import { supabase } from '../lib/supabaseClient'

export const eventsAPI = {
    // Get all events
    getAll: async () => {
        const { data, error } = await supabase
            .from('events')
            .select('*')
            .order('date', { ascending: true })

        if (error) throw error
        return data
    },

    // Get single event
    getOne: async (id) => {
        const { data, error } = await supabase
            .from('events')
            .select('*')
            .eq('id', id)
            .single()

        if (error) throw error
        return data
    },

    // Create event
    create: async (eventData) => {
        const { data, error } = await supabase
            .from('events')
            .insert([eventData])
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Update event
    update: async (id, eventData) => {
        const { data, error } = await supabase
            .from('events')
            .update(eventData)
            .eq('id', id)
            .select()
            .single()

        if (error) throw error
        return data
    },

    // Delete event
    delete: async (id) => {
        const { error } = await supabase
            .from('events')
            .delete()
            .eq('id', id)

        if (error) throw error
    },

    // Join event (add user to attendees)
    joinEvent: async (eventId, userId) => {
        // First, get current attendees
        const { data: event, error: fetchError } = await supabase
            .from('events')
            .select('attendees')
            .eq('id', eventId)
            .single()

        if (fetchError) throw fetchError

        const currentAttendees = event.attendees || []

        // Add user if not already in attendees
        if (!currentAttendees.includes(userId)) {
            const { data, error } = await supabase
                .from('events')
                .update({ attendees: [...currentAttendees, userId] })
                .eq('id', eventId)
                .select()
                .single()

            if (error) throw error
            return data
        }

        return event
    },

    // Leave event (remove user from attendees)
    leaveEvent: async (eventId, userId) => {
        const { data: event, error: fetchError } = await supabase
            .from('events')
            .select('attendees')
            .eq('id', eventId)
            .single()

        if (fetchError) throw fetchError

        const currentAttendees = event.attendees || []
        const updatedAttendees = currentAttendees.filter(id => id !== userId)

        const { data, error } = await supabase
            .from('events')
            .update({ attendees: updatedAttendees })
            .eq('id', eventId)
            .select()
            .single()

        if (error) throw error
        return data
    }
}
