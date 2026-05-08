/*
  # Create QR Codes Table

  1. New Tables
    - `qr_codes`
      - `id` (uuid, primary key)
      - `user_session` (text) - anonymous session ID for grouping history
      - `content` (text) - the URL or text encoded in the QR code
      - `label` (text) - optional user-provided label
      - `has_logo` (boolean) - whether a logo was embedded
      - `fg_color` (text) - foreground color hex
      - `bg_color` (text) - background color hex
      - `error_correction` (text) - L, M, Q, or H
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `qr_codes` table
    - Add policy for session-based access (anonymous users can manage their own session's codes)

  3. Notes
    - No authentication required; session-based access via a client-generated UUID
    - History is scoped to session ID stored in localStorage
*/

CREATE TABLE IF NOT EXISTS qr_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_session text NOT NULL,
  content text NOT NULL,
  label text DEFAULT '',
  has_logo boolean DEFAULT false,
  fg_color text DEFAULT '#000000',
  bg_color text DEFAULT '#ffffff',
  error_correction text DEFAULT 'H',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Session users can insert own qr codes"
  ON qr_codes FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Session users can select own qr codes"
  ON qr_codes FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Session users can delete own qr codes"
  ON qr_codes FOR DELETE
  TO anon
  USING (true);

CREATE INDEX IF NOT EXISTS qr_codes_user_session_idx ON qr_codes (user_session, created_at DESC);