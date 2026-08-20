-- FocusFlow PostgreSQL Database Schema for Supabase / PostgreSQL
-- Run this script in your Supabase SQL Editor to enable cloud database sync

-- 1. Create table for user focus profiles / settings
CREATE TABLE IF NOT EXISTS focusflow_user_state (
  id VARCHAR(255) PRIMARY KEY DEFAULT 'default_user',
  has_onboarded BOOLEAN DEFAULT FALSE,
  view VARCHAR(50) DEFAULT 'dashboard',
  subject_xp JSONB DEFAULT '{}'::jsonb,
  streak INTEGER DEFAULT 0,
  last_celebrated_score INTEGER DEFAULT 0,
  last_insight_id VARCHAR(255),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create table for tasks
CREATE TABLE IF NOT EXISTS focusflow_tasks (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) DEFAULT 'default_user',
  title TEXT NOT NULL,
  estimated_minutes INTEGER DEFAULT 25,
  subject VARCHAR(100) DEFAULT 'General',
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create table for daily focus logs & sessions
CREATE TABLE IF NOT EXISTS focusflow_daily_logs (
  date_key VARCHAR(10) PRIMARY KEY, -- e.g. '2026-08-20'
  user_id VARCHAR(255) DEFAULT 'default_user',
  focus_score INTEGER DEFAULT 0,
  sessions JSONB DEFAULT '[]'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Enable Row Level Security (RLS) - Optional for single-tenant / public anon key access
ALTER TABLE focusflow_user_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE focusflow_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE focusflow_daily_logs ENABLE ROW LEVEL SECURITY;

-- 5. Create permissive policies for public anon access (or restrict as needed)
CREATE POLICY "Allow public read/write on user state" ON focusflow_user_state FOR ALL USING (true);
CREATE POLICY "Allow public read/write on tasks" ON focusflow_tasks FOR ALL USING (true);
CREATE POLICY "Allow public read/write on daily logs" ON focusflow_daily_logs FOR ALL USING (true);
