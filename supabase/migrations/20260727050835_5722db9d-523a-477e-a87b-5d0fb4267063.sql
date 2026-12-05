-- Tables: remove permissive public policies
DROP POLICY IF EXISTS "Public read students" ON public.students;
DROP POLICY IF EXISTS "Anyone can update fee status" ON public.students;
DROP POLICY IF EXISTS "Public read payments" ON public.payments;
DROP POLICY IF EXISTS "Anyone can submit payment" ON public.payments;
DROP POLICY IF EXISTS "Public read admissions" ON public.admissions;
DROP POLICY IF EXISTS "Anyone can submit admission" ON public.admissions;

REVOKE ALL ON public.students FROM anon, authenticated;
REVOKE ALL ON public.payments FROM anon, authenticated;
REVOKE ALL ON public.admissions FROM anon, authenticated;

GRANT ALL ON public.students TO service_role;
GRANT ALL ON public.payments TO service_role;
GRANT ALL ON public.admissions TO service_role;

-- Storage: remove open bucket policies (bucket stays private, server-side access only)
DROP POLICY IF EXISTS "Anyone read payment screenshots" ON storage.objects;
DROP POLICY IF EXISTS "Anyone upload payment screenshots" ON storage.objects;