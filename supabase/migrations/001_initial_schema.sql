-- Travel Connect — Schéma initial
-- Exécuter dans l'éditeur SQL Supabase

-- Villes
CREATE TABLE IF NOT EXISTS cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  display_name TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  osm_id TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Profils utilisateurs
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  current_city_id UUID REFERENCES cities(id),
  visible_on_map BOOLEAN DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Messages chat par ville
CREATE TABLE IF NOT EXISTS city_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(content) <= 500 AND char_length(content) > 0),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_city_messages_city_id ON city_messages(city_id, created_at DESC);

-- Événements
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) <= 100),
  description TEXT NOT NULL DEFAULT '',
  location_name TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_city_starts ON events(city_id, starts_at);

-- Participants aux événements
CREATE TABLE IF NOT EXISTS event_participants (
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (event_id, user_id)
);

-- Trigger : créer profil à l'inscription
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- RLS
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE city_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_participants ENABLE ROW LEVEL SECURITY;

-- Cities : lecture pour tous les authentifiés, insertion pour tous
CREATE POLICY "cities_select" ON cities FOR SELECT TO authenticated USING (true);
CREATE POLICY "cities_insert" ON cities FOR INSERT TO authenticated WITH CHECK (true);

-- Profiles
CREATE POLICY "profiles_select" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- Messages : lire/écrire si même ville
CREATE POLICY "messages_select" ON city_messages FOR SELECT TO authenticated
  USING (
    city_id = (SELECT current_city_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "messages_insert" ON city_messages FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND city_id = (SELECT current_city_id FROM profiles WHERE id = auth.uid())
  );

-- Events
CREATE POLICY "events_select" ON events FOR SELECT TO authenticated
  USING (
    city_id = (SELECT current_city_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "events_insert" ON events FOR INSERT TO authenticated
  WITH CHECK (
    creator_id = auth.uid()
    AND city_id = (SELECT current_city_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "events_update_own" ON events FOR UPDATE TO authenticated
  USING (creator_id = auth.uid());

CREATE POLICY "events_delete_own" ON events FOR DELETE TO authenticated
  USING (creator_id = auth.uid());

-- Event participants
CREATE POLICY "participants_select" ON event_participants FOR SELECT TO authenticated USING (true);

CREATE POLICY "participants_insert" ON event_participants FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND event_id IN (
      SELECT id FROM events
      WHERE city_id = (SELECT current_city_id FROM profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "participants_delete_own" ON event_participants FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- Realtime pour le chat
ALTER PUBLICATION supabase_realtime ADD TABLE city_messages;
