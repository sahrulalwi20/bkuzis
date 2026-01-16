-- Add user_id column to transactions table
ALTER TABLE public.transactions ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Drop existing RLS policies
DROP POLICY IF EXISTS "Anyone can delete transactions" ON public.transactions;
DROP POLICY IF EXISTS "Anyone can insert transactions" ON public.transactions;
DROP POLICY IF EXISTS "Anyone can update transactions" ON public.transactions;
DROP POLICY IF EXISTS "Anyone can view transactions" ON public.transactions;

-- Create new RLS policies for authenticated users only
CREATE POLICY "Users can view their own transactions" 
ON public.transactions 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transactions" 
ON public.transactions 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transactions" 
ON public.transactions 
FOR UPDATE 
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own transactions" 
ON public.transactions 
FOR DELETE 
TO authenticated
USING (auth.uid() = user_id);

-- Update storage bucket policies to be user-specific
DROP POLICY IF EXISTS "Anyone can upload bukti" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view bukti" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update bukti" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete bukti" ON storage.objects;

CREATE POLICY "Users can upload bukti"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'bukti' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their bukti"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'bukti' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their bukti"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'bukti' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their bukti"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'bukti' AND auth.uid()::text = (storage.foldername(name))[1]);