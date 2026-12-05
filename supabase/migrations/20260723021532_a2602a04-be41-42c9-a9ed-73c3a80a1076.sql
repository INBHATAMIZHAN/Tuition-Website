
-- Students
CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  standard TEXT NOT NULL,
  school_name TEXT NOT NULL,
  parent_mobile TEXT NOT NULL,
  photo_url TEXT,
  attendance_pct INT NOT NULL DEFAULT 92,
  strong_subjects TEXT[] NOT NULL DEFAULT '{}',
  weak_subjects TEXT[] NOT NULL DEFAULT '{}',
  recent_report TEXT,
  monthly_fee_amount INT NOT NULL DEFAULT 1500,
  monthly_fee_status TEXT NOT NULL DEFAULT 'pending',
  fee_paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.students TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.students TO authenticated;
GRANT ALL ON public.students TO service_role;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read students" ON public.students FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can update fee status" ON public.students FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- Admissions
CREATE TABLE public.admissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name TEXT NOT NULL,
  standard TEXT NOT NULL,
  school_name TEXT NOT NULL,
  parent_mobile TEXT NOT NULL,
  advance_amount INT NOT NULL DEFAULT 2000,
  payment_screenshot_url TEXT,
  payment_date DATE,
  payment_time TIME,
  transaction_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending_verification',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.admissions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admissions TO authenticated;
GRANT ALL ON public.admissions TO service_role;
ALTER TABLE public.admissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit admission" ON public.admissions FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Public read admissions" ON public.admissions FOR SELECT TO anon, authenticated USING (true);

-- Payments (monthly)
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  amount INT NOT NULL,
  screenshot_url TEXT,
  payment_date DATE,
  payment_time TIME,
  transaction_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending_verification',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.payments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit payment" ON public.payments FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Public read payments" ON public.payments FOR SELECT TO anon, authenticated USING (true);

-- Seed students
INSERT INTO public.students (name, standard, school_name, parent_mobile, attendance_pct, strong_subjects, weak_subjects, recent_report, monthly_fee_status, fee_paid_at) VALUES
('Aarav Kumar', '3rd Standard', 'St. Marys School', '+91 98765 43210', 95, ARRAY['Math','Science'], ARRAY['English'], 'Excellent progress in Math Olympiad prep.', 'paid', now() - interval '5 days'),
('Diya Sharma', '5th Standard', 'DAV Public School', '+91 98765 43211', 98, ARRAY['English','Social'], ARRAY['Math'], 'Top scorer in class this term.', 'pending', NULL),
('Rohan Patel', '2nd Standard', 'Kendriya Vidyalaya', '+91 98765 43212', 88, ARRAY['Science'], ARRAY['English','Math'], 'Improving steadily in reading.', 'pending', NULL),
('Meera Iyer', '4th Standard', 'St. Marys School', '+91 98765 43213', 96, ARRAY['Math','Science','English'], ARRAY[]::TEXT[], 'All-rounder, exceptional student.', 'paid', now() - interval '10 days'),
('Vihaan Reddy', '1st Standard', 'DAV Public School', '+91 98765 43214', 91, ARRAY['Art'], ARRAY['Writing'], 'Loves creative activities.', 'pending', NULL),
('Ananya Nair', '5th Standard', 'Vidya Mandir', '+91 98765 43215', 94, ARRAY['Math','Social'], ARRAY['Science'], 'Great analytical skills.', 'paid', now() - interval '2 days'),
('Kabir Singh', '3rd Standard', 'St. Marys School', '+91 98765 43216', 90, ARRAY['English'], ARRAY['Math'], 'Reading fluency improving.', 'pending', NULL),
('Ishaani Rao', '4th Standard', 'Vidya Mandir', '+91 98765 43217', 97, ARRAY['Science','Math'], ARRAY[]::TEXT[], 'Winner of Science Fair.', 'paid', now() - interval '7 days');
