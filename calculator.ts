// calculator.ts
import { GrahamValuation, BazinValuation } from './types';

export function calculateGraham(lpa?: number, vpa?: number): GrahamValuation {
  const graham: GrahamValuation = {};
  
  if (lpa !== undefined) {
    graham.lpa = lpa;
  }
  
  if (vpa !== undefined) {
    graham.vpa = vpa;
  }
  
  if (lpa !== undefined && vpa !== undefined && lpa > 0 && vpa > 0) {
    graham.value = Math.sqrt(22.5 * lpa * vpa);
  }
  
  return graham;
}

export function calculateBazin(dividendsPerYear: Record<number, number>): BazinValuation {
  const bazin: BazinValuation = {};
  
  const currentYear = new Date().getFullYear();
  const relevantYears = [currentYear - 3, currentYear - 2, currentYear - 1];
  
  const total = relevantYears.reduce((sum, year) => sum + (dividendsPerYear[year] || 0), 0);
  
  if (total > 0) {
    bazin.average = total / 3;
    bazin.low = bazin.average / 0.10;  // 10% yield
    bazin.high = bazin.average / 0.06; // 6% yield
  }
  
  return bazin;
}

export function parseBrNumber(numberStr: string): number {
  // Convert Brazilian number format (1.234,56) to float
  return parseFloat(numberStr.replace(/\./g, '').replace(',', '.'));
}
