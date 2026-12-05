ALTER TABLE public.students ALTER COLUMN monthly_fee_amount SET DEFAULT 250;
ALTER TABLE public.students ALTER COLUMN monthly_fee_status SET DEFAULT 'pending';
ALTER TABLE public.admissions ALTER COLUMN advance_amount SET DEFAULT 200;