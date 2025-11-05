-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  username TEXT UNIQUE,
  avatar_url TEXT,
  preferred_language TEXT DEFAULT 'en',
  preferred_region TEXT DEFAULT 'global',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Memes Table
CREATE TABLE IF NOT EXISTS memes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT NOT NULL,
  template_id TEXT,
  language TEXT NOT NULL DEFAULT 'en',
  region TEXT NOT NULL DEFAULT 'global',
  is_trending BOOLEAN DEFAULT FALSE,
  likes_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  moderation_status TEXT DEFAULT 'pending' CHECK (moderation_status IN ('approved', 'pending', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Meme History Table
CREATE TABLE IF NOT EXISTS meme_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  meme_id UUID NOT NULL REFERENCES memes(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trending Memes Table
CREATE TABLE IF NOT EXISTS trending_memes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meme_id UUID NOT NULL REFERENCES memes(id) ON DELETE CASCADE,
  region TEXT NOT NULL,
  language TEXT NOT NULL,
  score NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(meme_id, region, language)
);

-- Reports Table
CREATE TABLE IF NOT EXISTS meme_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meme_id UUID NOT NULL REFERENCES memes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_memes_user_id ON memes(user_id);
CREATE INDEX IF NOT EXISTS idx_memes_region ON memes(region);
CREATE INDEX IF NOT EXISTS idx_memes_language ON memes(language);
CREATE INDEX IF NOT EXISTS idx_memes_trending ON memes(is_trending);
CREATE INDEX IF NOT EXISTS idx_memes_created_at ON memes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_trending_memes_region ON trending_memes(region);
CREATE INDEX IF NOT EXISTS idx_trending_memes_language ON trending_memes(language);
CREATE INDEX IF NOT EXISTS idx_trending_memes_score ON trending_memes(score DESC);
CREATE INDEX IF NOT EXISTS idx_meme_history_user_id ON meme_history(user_id);
CREATE INDEX IF NOT EXISTS idx_meme_history_created_at ON meme_history(created_at DESC);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_memes_updated_at BEFORE UPDATE ON memes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_trending_memes_updated_at BEFORE UPDATE ON trending_memes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE memes ENABLE ROW LEVEL SECURITY;
ALTER TABLE meme_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE trending_memes ENABLE ROW LEVEL SECURITY;
ALTER TABLE meme_reports ENABLE ROW LEVEL SECURITY;

-- User Profiles Policies
CREATE POLICY "Users can view all profiles" ON user_profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Memes Policies
CREATE POLICY "Anyone can view approved memes" ON memes
  FOR SELECT USING (moderation_status = 'approved' OR user_id = auth.uid());

CREATE POLICY "Users can create memes" ON memes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own memes" ON memes
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own memes" ON memes
  FOR DELETE USING (auth.uid() = user_id);

-- Meme History Policies
CREATE POLICY "Users can view own history" ON meme_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own history" ON meme_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Trending Memes Policies
CREATE POLICY "Anyone can view trending memes" ON trending_memes
  FOR SELECT USING (true);

-- Reports Policies
CREATE POLICY "Users can create reports" ON meme_reports
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view own reports" ON meme_reports
  FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);
