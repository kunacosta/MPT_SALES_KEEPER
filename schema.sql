-- Create the daily_sales table
CREATE TABLE IF NOT EXISTS daily_sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL,
    category TEXT NOT NULL,
    sales_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    quantity_sold INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE (date, category)
);

-- Enable Row Level Security
ALTER TABLE daily_sales ENABLE ROW LEVEL SECURITY;

-- Create policy to allow authenticated users to perform all actions
CREATE POLICY "Allow authenticated users full access" ON daily_sales
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Indices for performance
CREATE INDEX IF NOT EXISTS idx_daily_sales_date ON daily_sales (date);
CREATE INDEX IF NOT EXISTS idx_daily_sales_category ON daily_sales (category);

-- List of categories for reference/seeding if needed (handled in application logic)
-- BATTERY (CLOCK), Bigotti, Bonia, Caesar, Casio, Cro wc, Chronctech, Digitec, Daniel klein, J.bovier, L. strap, Mini Focus, Naviforce, Pvc strap, R-bat, R&E, REWARDS WATCH, S-bat, Slo/pokemon, S.parts, Submarine, service
