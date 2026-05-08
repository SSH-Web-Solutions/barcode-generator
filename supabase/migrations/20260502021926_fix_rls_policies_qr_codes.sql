/*
  # Fix RLS Policies for qr_codes Table

  1. Security Changes
    - Drop the overly permissive INSERT and DELETE policies that used `WITH CHECK (true)` and `USING (true)`
    - Replace with policies that enforce session-based access:
      - INSERT: WITH CHECK must verify the inserted row's `user_session` matches the session ID sent via request headers
      - DELETE: USING must verify the existing row's `user_session` matches the session ID sent via request headers
      - SELECT: USING must verify the row's `user_session` matches the session ID sent via request headers
    - Uses a helper function `get_session_id()` that extracts the session ID from the `x-session-id` request header

  2. New Functions
    - `get_session_id()` — returns the value of the `x-session-id` header from the current request

  3. Important Notes
    - The `x-session-id` header must be sent with every Supabase client request
    - This is set via the Supabase client `headers` option
    - Without the header, all operations will be denied (secure by default)
*/

-- Create helper function to extract session ID from request headers
CREATE OR REPLACE FUNCTION public.get_session_id()
RETURNS text
LANGUAGE sql
STABLE
AS $$
  SELECT nullif(current_setting('request.headers', true)::json->>'x-session-id', '')::text;
$$;

-- Drop the overly permissive policies
DROP POLICY IF EXISTS "Session users can insert own qr codes" ON public.qr_codes;
DROP POLICY IF EXISTS "Session users can select own qr codes" ON public.qr_codes;
DROP POLICY IF EXISTS "Session users can delete own qr codes" ON public.qr_codes;

-- Recreate with proper session-based checks
CREATE POLICY "Session users can insert own qr codes"
  ON public.qr_codes FOR INSERT
  TO anon
  WITH CHECK (user_session = public.get_session_id());

CREATE POLICY "Session users can select own qr codes"
  ON public.qr_codes FOR SELECT
  TO anon
  USING (user_session = public.get_session_id());

CREATE POLICY "Session users can delete own qr codes"
  ON public.qr_codes FOR DELETE
  TO anon
  USING (user_session = public.get_session_id());