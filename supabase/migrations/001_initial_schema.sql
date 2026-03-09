-- Core rider identity
CREATE TABLE riders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  strava_athlete_id BIGINT UNIQUE,
  display_name TEXT NOT NULL,
  profile_photo_url TEXT,
  is_admin BOOLEAN DEFAULT FALSE,
  is_club_member BOOLEAN DEFAULT FALSE,
  strava_access_token_enc TEXT,
  strava_refresh_token_enc TEXT,
  strava_token_expires_at TIMESTAMPTZ,
  strava_scope TEXT,
  deauthorized_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE rides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_date DATE NOT NULL UNIQUE,
  is_cancelled BOOLEAN DEFAULT FALSE,
  cancellation_reason TEXT,
  detected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rider_id UUID NOT NULL REFERENCES riders(id) ON DELETE CASCADE,
  ride_id UUID NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('strava', 'manual')),
  strava_activity_id BIGINT,
  distance_m REAL,
  moving_time_s INTEGER,
  elapsed_time_s INTEGER,
  elevation_gain_m REAL,
  average_speed_mps REAL,
  max_speed_mps REAL,
  activity_type TEXT,
  start_lat DOUBLE PRECISION,
  start_lng DOUBLE PRECISION,
  end_lat DOUBLE PRECISION,
  end_lng DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(rider_id, ride_id)
);

CREATE TABLE segment_efforts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rider_id UUID NOT NULL REFERENCES riders(id) ON DELETE CASCADE,
  attendance_id UUID REFERENCES attendance(id) ON DELETE CASCADE,
  strava_segment_id BIGINT NOT NULL,
  segment_name TEXT NOT NULL,
  is_kom BOOLEAN DEFAULT FALSE,
  is_qom BOOLEAN DEFAULT FALSE,
  elapsed_time_s INTEGER,
  pr_rank INTEGER,
  detected_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE pub_clusters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  centroid_lat DOUBLE PRECISION NOT NULL,
  centroid_lng DOUBLE PRECISION NOT NULL,
  radius_m REAL DEFAULT 75,
  label TEXT,
  visit_count INTEGER DEFAULT 0,
  last_visited_at DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE app_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE sync_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sync_type TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('running', 'completed', 'failed')),
  riders_processed INTEGER DEFAULT 0,
  errors JSONB,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Indexes
CREATE INDEX idx_attendance_rider ON attendance(rider_id);
CREATE INDEX idx_attendance_ride ON attendance(ride_id);
CREATE INDEX idx_attendance_strava ON attendance(strava_activity_id);
CREATE INDEX idx_rides_date ON rides(ride_date);
CREATE INDEX idx_segment_efforts_rider ON segment_efforts(rider_id);
CREATE INDEX idx_segment_efforts_segment ON segment_efforts(strava_segment_id);
CREATE INDEX idx_riders_strava ON riders(strava_athlete_id);
CREATE INDEX idx_sync_log_type_status ON sync_log(sync_type, status);

-- Row Level Security
ALTER TABLE riders ENABLE ROW LEVEL SECURITY;
ALTER TABLE rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE segment_efforts ENABLE ROW LEVEL SECURITY;
ALTER TABLE pub_clusters ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_log ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "Public read riders" ON riders FOR SELECT USING (true);
CREATE POLICY "Public read rides" ON rides FOR SELECT USING (true);
CREATE POLICY "Public read attendance" ON attendance FOR SELECT USING (true);
CREATE POLICY "Public read segment_efforts" ON segment_efforts FOR SELECT USING (true);
CREATE POLICY "Public read pub_clusters" ON pub_clusters FOR SELECT USING (true);
CREATE POLICY "Public read app_config" ON app_config FOR SELECT USING (true);
CREATE POLICY "Public read sync_log" ON sync_log FOR SELECT USING (true);

-- Service role write policies (all writes go through API routes using service role)
CREATE POLICY "Service write riders" ON riders FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service write rides" ON rides FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service write attendance" ON attendance FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service write segment_efforts" ON segment_efforts FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service write pub_clusters" ON pub_clusters FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service write app_config" ON app_config FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service write sync_log" ON sync_log FOR ALL USING (auth.role() = 'service_role');
