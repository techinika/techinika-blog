-- Add external_links_clicks column to opportunities table
ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS external_links_clicks numeric DEFAULT 0;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_opportunities_external_links_clicks ON opportunities(external_links_clicks);