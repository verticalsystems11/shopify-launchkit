/*
  # Shopify LaunchPad Schema

  1. New Tables
    - `shopify_requests`
      - `id` (uuid, primary key) - Unique identifier for each request
      - `process_id` (uuid, unique, not null) - Process tracking ID
      - `product_name` (text, not null) - Name of the product
      - `user_email` (text, not null) - Email of the requester
      - `front_image_url` (text, not null) - URL of the front view image
      - `back_image_url` (text, nullable) - URL of the back view image
      - `side_image_url` (text, nullable) - URL of the top/side view image
      - `status` (text, not null, default 'pending') - Request status: pending, processing, completed, error
      - `output_data` (jsonb, nullable) - JSON data containing the completed kit results
      - `created_at` (timestamptz, default now()) - Timestamp of creation
      - `updated_at` (timestamptz, default now()) - Timestamp of last update

  2. Storage Buckets
    - `shopify_front_images` - Stores front view product images
    - `shopify_back_images` - Stores back view product images
    - `shopify_side_images` - Stores top/side view product images

  3. Security
    - Enable RLS on `shopify_requests` table
    - Add policy for public read access (for viewing request history)
    - Add policy for public insert access (for creating new requests)
    - Configure storage buckets for public access

  4. Important Notes
    - All storage buckets are configured to be publicly readable
    - The table allows anonymous users to insert and read data
    - Real-time subscriptions are enabled by default on all tables
*/

-- Create the shopify_requests table
CREATE TABLE IF NOT EXISTS shopify_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  process_id uuid UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  product_name text NOT NULL,
  user_email text NOT NULL,
  front_image_url text NOT NULL,
  back_image_url text,
  side_image_url text,
  status text NOT NULL DEFAULT 'pending',
  output_data jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE shopify_requests ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access
CREATE POLICY "Anyone can view requests"
  ON shopify_requests
  FOR SELECT
  USING (true);

-- Create policy for public insert access
CREATE POLICY "Anyone can create requests"
  ON shopify_requests
  FOR INSERT
  WITH CHECK (true);

-- Create policy for public update access (for n8n webhook to update status)
CREATE POLICY "Anyone can update requests"
  ON shopify_requests
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('shopify_front_images', 'shopify_front_images', true),
  ('shopify_back_images', 'shopify_back_images', true),
  ('shopify_side_images', 'shopify_side_images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for public access
CREATE POLICY "Public can upload front images"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'shopify_front_images');

CREATE POLICY "Public can read front images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'shopify_front_images');

CREATE POLICY "Public can upload back images"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'shopify_back_images');

CREATE POLICY "Public can read back images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'shopify_back_images');

CREATE POLICY "Public can upload side images"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'shopify_side_images');

CREATE POLICY "Public can read side images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'shopify_side_images');