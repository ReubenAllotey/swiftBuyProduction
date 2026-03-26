-- Add a dedicated second product image for hover/alternate display.
ALTER TABLE products
ADD COLUMN IF NOT EXISTS secondary_image_url VARCHAR(500);

