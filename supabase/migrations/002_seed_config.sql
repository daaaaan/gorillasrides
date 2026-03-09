INSERT INTO app_config (key, value) VALUES
  ('ride_detection', '{"day": 3, "start_hour": 17, "end_hour": 21, "min_distance_m": 5000, "timezone": "Europe/London"}'::jsonb),
  ('admin_athlete_ids', '[]'::jsonb),
  ('strava_club_id', 'null'::jsonb),
  ('current_season', '{"start": "2026-01-01", "end": "2026-12-31"}'::jsonb)
ON CONFLICT (key) DO NOTHING;
