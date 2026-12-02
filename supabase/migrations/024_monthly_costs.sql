CREATE TABLE IF NOT EXISTS public.monthly_costs (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  year       int  NOT NULL,
  month      int  NOT NULL,
  amount     numeric(10,2) NOT NULL DEFAULT 0,
  notes      text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(year, month)
);

CREATE OR REPLACE FUNCTION update_monthly_costs_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER monthly_costs_updated_at
  BEFORE UPDATE ON public.monthly_costs
  FOR EACH ROW EXECUTE FUNCTION update_monthly_costs_updated_at();

ALTER TABLE public.monthly_costs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin can manage monthly costs"
  ON public.monthly_costs FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
