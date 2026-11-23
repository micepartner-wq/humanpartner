-- Add download_count to notice_posts if it doesn't exist
ALTER TABLE public.notice_posts
ADD COLUMN IF NOT EXISTS download_count integer NOT NULL DEFAULT 0;

-- Create an RPC (Remote Procedure Call) to increment the download count securely
CREATE OR REPLACE FUNCTION increment_notice_download_count(p_notice_id text)
RETURNS void AS $$
BEGIN
  UPDATE public.notice_posts
  SET download_count = download_count + 1
  WHERE id = p_notice_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execution permission to authenticated and anon users
GRANT EXECUTE ON FUNCTION increment_notice_download_count(text) TO authenticated, anon;
