-- Close the anon bulk-read hole on resume data.
--
-- The prior migration (20260525000000) kept `cv_resumes_public_read` and
-- `cv_variants_public_read` — SELECT policies with `using (true)` granted to
-- the public/anon role — so unauthenticated browsers could render profile
-- pages via the anon key. But `using (true)` also means anyone holding the
-- (public-by-design) anon key can `SELECT * FROM cv_resumes` and dump every
-- row: ~196 emails + ~78 phone numbers in one request.
--
-- All public reads now go through the Next.js server using the service role
-- (see src/lib/resume-store.ts + resume-public.ts), which bypasses RLS. The
-- anon role no longer needs — and must not have — table-wide read access.
--
-- Deploy order: ship the app code (anon -> service_role reads) FIRST, then run
-- this migration. Running it before the code deploy would make live pages that
-- still read via anon return empty.

drop policy if exists "cv_resumes_public_read"  on public.cv_resumes;
drop policy if exists "cv_variants_public_read"  on public.cv_variants;

-- RLS stays enabled on both tables. With no remaining anon/public policy,
-- the anon role is denied by default; only the service role (which bypasses
-- RLS) can read. No policy is added back intentionally.
