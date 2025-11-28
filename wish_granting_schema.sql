-- Wish Granting System Database Schema
-- Run this SQL in your Supabase SQL Editor

-- 1. Wish grants table
CREATE TABLE wish_grants (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  post_id uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  granter_id uuid REFERENCES profiles(id) NOT NULL,
  owner_id uuid REFERENCES profiles(id) NOT NULL,
  status text CHECK (status IN ('pending', 'accepted', 'rejected')) DEFAULT 'pending',
  coins_spent integer NOT NULL,
  created_at timestamp DEFAULT now()
);

-- 2. Notifications table  
CREATE TABLE notifications (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  link text,
  read boolean DEFAULT false,
  created_at timestamp DEFAULT now()
);

-- 3. Enable RLS
ALTER TABLE wish_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- 4. Wish grants policies
CREATE POLICY "Users can view their own grants"
  ON wish_grants FOR SELECT
  USING (auth.uid() = granter_id OR auth.uid() = owner_id);

CREATE POLICY "Authenticated users can create grants"
  ON wish_grants FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Wish owners can update grant status"
  ON wish_grants FOR UPDATE
  USING (auth.uid() = owner_id);

-- 5. Notifications policies
CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- 6. Create indexes for performance
CREATE INDEX idx_wish_grants_post_id ON wish_grants(post_id);
CREATE INDEX idx_wish_grants_granter_id ON wish_grants(granter_id);
CREATE INDEX idx_wish_grants_owner_id ON wish_grants(owner_id);
CREATE INDEX idx_wish_grants_status ON wish_grants(status);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
