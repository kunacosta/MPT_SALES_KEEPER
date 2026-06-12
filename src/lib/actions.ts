'use server';

import { supabase } from './supabase';
import { SaleRecord, DailySalesData } from './types';
import { startOfMonth, endOfMonth, format } from 'date-fns';

export async function upsertDailySales(date: string, data: DailySalesData) {
  const records: SaleRecord[] = Object.entries(data).map(([category, values]) => ({
    date,
    category,
    sales_amount: values.sales_amount,
    quantity_sold: values.quantity_sold,
  }));

  const { error } = await supabase
    .from('daily_sales')
    .upsert(records, { onConflict: 'date,category' });

  if (error) {
    console.error('Error upserting sales:', error);
    throw new Error('Failed to save sales data');
  }

  return { success: true };
}

export async function fetchDailySales(date: string) {
  const { data, error } = await supabase
    .from('daily_sales')
    .select('*')
    .eq('date', date);

  if (error) {
    console.error('Error fetching daily sales:', error);
    return [];
  }

  return data as SaleRecord[];
}

export async function fetchMTDSales(date: string) {
  const selectedDate = new Date(date);
  const firstDay = format(startOfMonth(selectedDate), 'yyyy-MM-dd');
  
  const { data, error } = await supabase
    .from('daily_sales')
    .select('*')
    .gte('date', firstDay)
    .lte('date', date);

  if (error) {
    console.error('Error fetching MTD sales:', error);
    return [];
  }

  return data as SaleRecord[];
}
