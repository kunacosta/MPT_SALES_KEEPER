export const CATEGORIES = [
  'BATTERY (CLOCK)', 'Bigotti', 'Bonia', 'Caesar', 'Casio', 
  'Cro wc', 'Chronctech', 'Digitec', 'Daniel klein', 'J.bovier', 
  'L. strap', 'Mini Focus', 'Naviforce', 'Pvc strap', 'R-bat', 
  'R&E', 'REWARDS WATCH', 'S-bat', 'Slo/pokemon', 'S.parts', 
  'Submarine', 'service'
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface SaleRecord {
  id?: string;
  date: string;
  category: string;
  sales_amount: number;
  quantity_sold: number;
}

export interface DailySalesData {
  [category: string]: {
    sales_amount: number;
    quantity_sold: number;
  };
}
