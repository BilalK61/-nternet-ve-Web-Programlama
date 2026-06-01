-- Kullanıcıların organizatörleri takip etmesi
CREATE TABLE IF NOT EXISTS public.user_follows (
    follower_id     INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    following_id    INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (follower_id, following_id),
    CHECK (follower_id <> following_id)
);

CREATE INDEX IF NOT EXISTS idx_user_follows_following ON public.user_follows(following_id);

ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_follows_no_public_access"
    ON public.user_follows FOR ALL
    USING (false);
