-- Add policy for public read access to transactions
CREATE POLICY "Public can view all transactions"
ON public.transactions
FOR SELECT
USING (true);