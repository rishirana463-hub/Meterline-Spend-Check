BEGIN;
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY, snapshot jsonb NOT NULL, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY, report_id uuid NOT NULL REFERENCES reports(id), email text NOT NULL,
  company text NOT NULL, role text NOT NULL, spend_band text NOT NULL, intent text NOT NULL,
  created_at timestamptz DEFAULT now(), email_sent_at timestamptz, UNIQUE (report_id, email, intent)
);
CREATE TABLE IF NOT EXISTS usage_buckets (
  bucket text NOT NULL, window_start timestamptz NOT NULL, used integer NOT NULL,
  PRIMARY KEY (bucket, window_start)
);
CREATE TABLE IF NOT EXISTS rolling_intake_budget (
  bucket text PRIMARY KEY, attempts timestamptz[] NOT NULL
);
ALTER TABLE rolling_intake_budget ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_buckets ENABLE ROW LEVEL SECURITY;
COMMIT;
