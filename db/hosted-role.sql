-- Run as the database owner after schema.sql for a dedicated hosted app role.
-- Set its login password separately with your database administrator, never in Git.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'meterline_app') THEN
    CREATE ROLE meterline_app NOLOGIN;
  END IF;
END $$;
GRANT USAGE ON SCHEMA public TO meterline_app;
REVOKE ALL ON reports, leads, usage_buckets, rolling_intake_budget FROM PUBLIC;
GRANT SELECT, INSERT ON reports TO meterline_app;
GRANT SELECT, INSERT, UPDATE ON leads, usage_buckets, rolling_intake_budget TO meterline_app;
CREATE POLICY meterline_reports ON reports TO meterline_app USING (true) WITH CHECK (true);
CREATE POLICY meterline_leads ON leads TO meterline_app USING (true) WITH CHECK (true);
CREATE POLICY meterline_quota ON usage_buckets TO meterline_app USING (true) WITH CHECK (true);
CREATE POLICY meterline_intake_budget ON rolling_intake_budget TO meterline_app USING (true) WITH CHECK (true);
