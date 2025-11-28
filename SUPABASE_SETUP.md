# Backend Integration - Supabase Setup Guide

## 🎯 What We've Built

Your app now has a complete backend integration setup! Here's what's ready:

### ✅ Completed
- Supabase client configuration
- Authentication context with user state management
- Protected routes (redirects to login if not authenticated)
- Events API service (create, read, update, delete)
- Auth API service (signup, login, profile management)
- Login page with real authentication
- Error handling and loading states

---

## 🚀 Next Steps: Setting Up Supabase

### Step 1: Create Supabase Account
1. Go to [supabase.com](https://supabase.com)
2. Sign up and create a new project
3. Choose a project name (e.g., "handlles")
4. Set a database password (save this somewhere safe!)
5. Wait for project to initialize (~2 minutes)

### Step 2: Get Your API Credentials
1. Go to **Project Settings** → **API**
2. Copy your **Project URL** (looks like: `https://xxxxx.supabase.co`)
3. Copy your **anon/public** API key

### Step 3: Create .env File
1. Create a new file in your project root called `.env`
2. Add your credentials:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**Replace** `your-project-id` and `your-anon-key-here` with your actual credentials.

### Step 4: Set Up Database Tables
1. Go to **SQL Editor** in Supabase dashboard
2. Run this SQL to create the tables:

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique,
  name text,
  avatar_url text,
  bio text,
  location text,
  occupation text,
  coins integer default 1000,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

-- Events table
create table events (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  date timestamp not null,
  location text,
  price integer default 0,
  image_url text,
  category text,
  creator_id uuid references profiles(id),
  attendees jsonb default '[]'::jsonb,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

-- Enable Row Level Security
alter table profiles enable row level security;
alter table events enable row level security;

-- Profiles policies
create policy "Public profiles are viewable by everyone"
  on profiles for select
  using ( true );

create policy "Users can insert their own profile"
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile"
  on profiles for update
  using ( auth.uid() = id );

-- Events policies
create policy "Events are viewable by everyone"
  on events for select
  using ( true );

create policy "Authenticated users can create events"
  on events for insert
  with check ( auth.role() = 'authenticated' );

create policy "Users can update their own events"
  on events for update
  using ( auth.uid() = creator_id );

create policy "Users can delete their own events"
  on events for delete
  using ( auth.uid() = creator_id );

-- Function to handle new user creation
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name, coins)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'name',
    1000
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

### Step 5: Test the Setup
1. Restart your dev server: `npm run dev`
2. Go to `http://localhost:5173/login`
3. Try creating an account
4. Check if you're redirected to home after login
5. Check Supabase **Authentication** tab to see your new user

---

## 🔐 How Authentication Works

1. **Sign Up** → Creates user in Supabase Auth + profile in database
2. **Sign In** → Gets session token, stores in AuthContext
3. **Protected Routes** → Checks if user is logged in, redirects to /login if not
4. **Auto Session** → Session persists on page reload
5. **Sign Out** → Clears session and redirects to login

---

## 📁 Project Structure

```
src/
├── lib/
│   └── supabaseClient.js       # Supabase configuration
├── contexts/
│   └── AuthContext.jsx          # User authentication state
├── services/
│   └── api/
│       ├── events.js            # Events API calls
│       └── auth.js              # Auth API calls
├── components/
│   └── ProtectedRoute.jsx       # Route protection
└── pages/
    └── Login.jsx                # Login/Signup page (connected)
```

---

## 🐛 Troubleshooting

### "Missing Supabase environment variables"
- Make sure `.env` file exists in project root
- Check that variable names start with `VITE_`
- Restart dev server after creating `.env`

### "Invalid login credentials"
- Make sure you've confirmed your email (check spam folder)
- Try signing up instead if account doesn't exist
- Check Supabase dashboard → Authentication to see users

### "Permission denied" errors
- Make sure you ran all the SQL policies
- Check Row Level Security is enabled
- Verify policies in Supabase → Authentication → Policies

---

## 🎨 What's Next?

Once Supabase is set up, we can:
1. Connect Events page to real database
2. Add image upload for events
3. Implement real-time messaging
4. Add Wishes and Freeshop backend
5. Deploy to production!

---

## Need Help?

If you run into issues, check:
1. Supabase dashboard → Logs

### Step 6: Add Posts Table (Required for Wishes/Polls)
Run this SQL to create the `posts` table:

```sql
create table posts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) not null,
  content text,
  type text check (type in ('wish', 'poll', 'quiz')),
  image_url text,
  poll_options jsonb,
  quiz_options jsonb,
  correct_answer integer,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

-- Enable RLS
alter table posts enable row level security;

-- Policies
create policy "Posts are viewable by everyone"
  on posts for select
  using ( true );

create policy "Authenticated users can create posts"
  on posts for insert
  with check ( auth.role() = 'authenticated' );

create policy "Users can delete their own posts"
  on posts for delete
  using ( auth.uid() = user_id );
```
