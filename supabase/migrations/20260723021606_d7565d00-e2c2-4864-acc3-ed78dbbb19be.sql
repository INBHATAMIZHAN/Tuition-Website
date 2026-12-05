
CREATE POLICY "Anyone upload payment screenshots" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'payment-screenshots');
CREATE POLICY "Anyone read payment screenshots" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'payment-screenshots');
