-- Online Status Privacy Feature Migration
-- Run this SQL in Supabase SQL Editor

-- Add online_status_privacy column to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS online_status_privacy text DEFAULT 'online' CHECK (online_status_privacy IN ('online', 'invisible'));

-- Add last_seen column to track user activity
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS last_seen timestamp DEFAULT now();

-- Add index for better query performance when checking online users
CREATE INDEX IF NOT EXISTS idx_profiles_last_seen ON profiles(last_seen);
CREATE INDEX IF NOT EXISTS idx_profiles_online_status ON profiles(online_status_privacy);

-- Optional: Add a comment to the columns
COMMENT ON COLUMN profiles.online_status_privacy IS 'User preference for online status visibility: online (visible) or invisible (appear offline)';
COMMENT ON COLUMN profiles.last_seen IS 'Timestamp of user''s last activity, used to determine if user is currently online';
