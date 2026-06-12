'use client';

import { useState, useEffect } from 'react';
import { CATEGORIES, DailySalesData, SaleRecord } from '@/lib/types';
import { upsertDailySales, fetchDailySales, fetchMTDSales } from '@/lib/actions';
import { format, parseISO } from 'date-fns';
import { ClipboardCopy, Save, Loader2 } from 'lucide-react';

export default function SalesTracker() {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [salesData, setSalesData] = useState<DailySalesData>(
    CATEGORIES.reduce((acc, cat) => ({ ...acc, [cat]: { sales_amount: 0, quantity_sold: 0 } }), {})
  );
  const [mtdData, setMtdData] = useState<SaleRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, [date]);

  const loadData = async () => {
    setLoading(true);
    const [daily, mtd] = await Promise.all([
      fetchDailySales(date),
      fetchMTDSales(date)
    ]);

    const newSalesData = CATEGORIES.reduce((acc, cat) => {
      const record = daily.find(r => r.category === cat);
      return {
        ...acc,
        [cat]: record 
          ? { sales_amount: Number(record.sales_amount), quantity_sold: record.quantity_sold }
          : { sales_amount: 0, quantity_sold: 0 }
      };
    }, {});

    setSalesData(newSalesData);
    setMtdData(mtd);
    setLoading(false);
  };

  const handleInputChange = (category: string, field: 'sales_amount' | 'quantity_sold', value: string) => {
    const numValue = value === '' ? 0 : parseFloat(value);
    setSalesData(prev => ({
      ...prev,
      [category]: { ...prev[category], [field]: numValue }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await upsertDailySales(date, salesData);
      await loadData();
      alert('✅ Saved!');
    } catch (error) {
      alert('Error saving data');
    }
    setSaving(false);
  };

  const calculateMTD = (category: string) => {
    const categoryMtd = mtdData.filter(r => r.category === category);
    return categoryMtd.reduce((acc, r) => ({
      sales: acc.sales + Number(r.sales_amount),
      qty: acc.qty + r.quantity_sold
    }), { sales: 0, qty: 0 });
  };

  const generateReport = () => {
    const d = parseISO(date);
    const dayStr = format(d, 'd');
    const monthStr = format(d, 'MMM');
    const yearStr = format(d, 'yy');
    
    const dailyTotal = Object.values(salesData).reduce((acc, v) => acc + v.sales_amount, 0);
    const mtdTotal = mtdData.reduce((acc, r) => acc + Number(r.sales_amount), 0);

    let report = `✅ Saved!\n\n${dayStr} ${monthStr} ${yearStr}(MRT)\n*Sale RM ${dailyTotal.toFixed(2)}\n\n`;

    CATEGORIES.forEach(cat => {
      const daily = salesData[cat];
      const mtd = calculateMTD(cat);
      const fmt = (n: number) => Number.isInteger(n) ? n.toString() : n.toFixed(2);
      
      report += `${cat} =${fmt(daily.sales_amount)}/${fmt(mtd.sales)}⌚${daily.quantity_sold}/${mtd.qty}\n`;
    });

    report += `\nTotal 1-${dayStr} ${monthStr} ${yearStr}\n*Rm ${mtdTotal.toFixed(2)}`;

    navigator.clipboard.writeText(report);
    alert('Report copied to clipboard!');
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-gray-900">Sales Tracker</h1>
        <div className="flex items-center gap-4">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border rounded-md px-3 py-2"
          />
          <button
            onClick={generateReport}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition"
          >
            <ClipboardCopy size={20} /> Copy Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold mb-6">Enter Daily Sales</h2>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {CATEGORIES.map(cat => (
              <div key={cat} className="grid grid-cols-12 gap-2 items-center border-b pb-3">
                <div className="col-span-4 font-medium text-sm text-gray-700">{cat}</div>
                <div className="col-span-4">
                  <input
                    type="number"
                    placeholder="RM"
                    value={salesData[cat].sales_amount || ''}
                    onChange={(e) => handleInputChange(cat, 'sales_amount', e.target.value)}
                    className="w-full border rounded px-2 py-1 text-sm"
                  />
                </div>
                <div className="col-span-4">
                  <input
                    type="number"
                    placeholder="Qty"
                    value={salesData[cat].quantity_sold || ''}
                    onChange={(e) => handleInputChange(cat, 'quantity_sold', e.target.value)}
                    className="w-full border rounded px-2 py-1 text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full mt-6 flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400"
          >
            {saving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
            {saving ? 'Saving...' : 'Save All Entries'}
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-indigo-900 text-white p-6 rounded-xl shadow-lg">
            <h2 className="text-lg font-medium opacity-80 mb-2">Total Monthly Performance</h2>
            <div className="text-4xl font-bold">
              RM {mtdData.reduce((acc, r) => acc + Number(r.sales_amount), 0).toFixed(2)}
            </div>
            <p className="mt-2 text-sm opacity-80">
              Month to Date: 1 {format(parseISO(date), 'MMM yyyy')} - {format(parseISO(date), 'd MMM yyyy')}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold mb-4">Daily Summary Preview</h2>
            <div className="text-sm font-mono bg-gray-50 p-4 rounded-lg whitespace-pre-wrap">
              {format(parseISO(date), 'd MMM yy')}(MRT)
              {"\n"}*Sale RM {Object.values(salesData).reduce((acc, v) => acc + v.sales_amount, 0).toFixed(2)}
              {"\n\n"}
              {CATEGORIES.slice(0, 5).map(cat => {
                const daily = salesData[cat];
                const mtd = calculateMTD(cat);
                return `${cat} =${daily.sales_amount}/${mtd.sales}⌚${daily.quantity_sold}/${mtd.qty}\n`;
              })}
              ...
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
