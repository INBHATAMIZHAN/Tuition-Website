-- Explicit deny-all policies: all app access flows through trusted server functions (service_role),
-- which bypasses RLS. These policies make the intent explicit for anon/authenticated clients.

CREATE POLICY "No direct client access to students"
ON public.students FOR ALL TO anon, authenticated
USING (false) WITH CHECK (false);

CREATE POLICY "No direct client access to payments"
ON public.payments FOR ALL TO anon, authenticated
USING (false) WITH CHECK (false);

CREATE POLICY "No direct client access to admissions"
ON public.admissions FOR ALL TO anon, authenticated
USING (false) WITH CHECK (false);

-- Storage: payment-screenshots is private; uploads happen only via one-time signed upload URLs
-- and reads only via server-issued signed URLs. Deny all direct client access explicitly.
CREATE POLICY "No direct client access to payment screenshots"
ON storage.objects FOR ALL TO anon, authenticated
USING (bucket_id <> 'payment-screenshots')
WITH CHECK (bucket_id <> 'payment-screenshots');
