-- Add image_ref column to authors table to reference assets table
ALTER TABLE authors ADD COLUMN IF NOT EXISTS image_ref uuid REFERENCES assets(id) ON DELETE SET NULL;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_authors_image_ref ON authors(image_ref);
