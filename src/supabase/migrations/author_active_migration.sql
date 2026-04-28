-- Add active column to authors table to control public visibility
ALTER TABLE authors ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT true;

-- Add index for better query performance on active filter
CREATE INDEX IF NOT EXISTS idx_authors_active ON authors(active);

-- Optional: Set specific authors as inactive (uncomment and modify as needed)
-- UPDATE authors SET active = false WHERE username IN ('inactive_author1', 'inactive_author2');
