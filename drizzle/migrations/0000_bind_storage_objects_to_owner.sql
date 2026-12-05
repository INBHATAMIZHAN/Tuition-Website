ALTER POLICY "No direct client access to payment screenshots"
ON storage.objects
USING (bucket_id <> 'payment-screenshots' AND owner_id = (select auth.uid()::text))
WITH CHECK (bucket_id <> 'payment-screenshots' AND owner_id = (select auth.uid()::text));