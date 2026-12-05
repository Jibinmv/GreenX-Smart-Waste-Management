-- Add is_authentic column to complaints table
-- Run this in MySQL to add the authenticity tracking column

ALTER TABLE complaints 
ADD COLUMN is_authentic BOOLEAN DEFAULT NULL COMMENT 'NULL = not verified, TRUE = authentic, FALSE = fake';

-- Add index for faster queries
CREATE INDEX idx_is_authentic ON complaints(is_authentic);
