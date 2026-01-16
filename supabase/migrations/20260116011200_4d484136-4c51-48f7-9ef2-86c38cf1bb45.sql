-- Create transactions table
CREATE TABLE public.transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  bukti TEXT NOT NULL,
  bukti_file_url TEXT,
  bukti_file_name TEXT,
  bukti_file_type TEXT,
  description TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- For now, allow public access (no auth required)
-- Users can view all transactions
CREATE POLICY "Anyone can view transactions" 
ON public.transactions 
FOR SELECT 
USING (true);

-- Anyone can insert transactions
CREATE POLICY "Anyone can insert transactions" 
ON public.transactions 
FOR INSERT 
WITH CHECK (true);

-- Anyone can update transactions
CREATE POLICY "Anyone can update transactions" 
ON public.transactions 
FOR UPDATE 
USING (true);

-- Anyone can delete transactions
CREATE POLICY "Anyone can delete transactions" 
ON public.transactions 
FOR DELETE 
USING (true);

-- Create storage bucket for bukti files
INSERT INTO storage.buckets (id, name, public)
VALUES ('bukti', 'bukti', true);

-- Storage policies for bukti bucket
CREATE POLICY "Anyone can view bukti files"
ON storage.objects FOR SELECT
USING (bucket_id = 'bukti');

CREATE POLICY "Anyone can upload bukti files"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'bukti');

CREATE POLICY "Anyone can update bukti files"
ON storage.objects FOR UPDATE
USING (bucket_id = 'bukti');

CREATE POLICY "Anyone can delete bukti files"
ON storage.objects FOR DELETE
USING (bucket_id = 'bukti');