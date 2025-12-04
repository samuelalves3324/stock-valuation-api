// scraper.ts
import { StockData } from './types';
import { calculateGraham, calculateBazin, parseBrNumber } from './calculator';
import * as cheerio from 'cheerio';

export async function getStockData(ticker: string): Promise<StockData> {
  const url = `https://investidor10.com.br/acoes/${ticker}/`;
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
  };

  try {
    const response = await fetch(url, { headers });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const html = await response.text();
    return await scrapeWithCheerio(ticker, html);

  } catch (error) {
    return {
      graham: {},
      bazin: {},
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

async function scrapeWithCheerio(ticker: string, html: string): Promise<StockData> {
  const $ = cheerio.load(html);
  
  // Extract LPA
  let lpa: number | undefined;
  // Find the element containing "LPA" text
  // We look for span that contains "LPA" exactly or "LPA "
  $('span').each((_: number, el: any) => {
    const text = $(el).text().trim();
    if (text === 'LPA' || text.startsWith('LPA ')) {
      // Strategy 1: Next sibling with class value
      let valueDiv = $(el).next('.value');
      
      // Strategy 2: If not found, try parent's next sibling (sometimes structure varies)
      if (!valueDiv.length) {
        valueDiv = $(el).parent().next('.value');
      }
      
      // Strategy 3: Look inside the closest card
      if (!valueDiv.length) {
         valueDiv = $(el).closest('._card').find('.value').first();
      }

      if (valueDiv.length) {
        const valSpan = valueDiv.find('span').first();
        const valText = valSpan.length ? valSpan.text().trim() : valueDiv.text().trim();
        
        if (valText && /[\d.,]+/.test(valText)) {
          try {
            lpa = parseBrNumber(valText);
            return false; // break loop
          } catch (e) { console.error('Error parsing LPA', e); }
        }
      }
    }
  });
  
  // Extract VPA
  let vpa: number | undefined;
  $('span').each((_: number, el: any) => {
    const text = $(el).text().trim();
    if (text === 'VPA' || text.startsWith('VPA ')) {
      let valueDiv = $(el).next('.value');
      
      if (!valueDiv.length) {
        valueDiv = $(el).parent().next('.value');
      }
      
      if (!valueDiv.length) {
         valueDiv = $(el).closest('._card').find('.value').first();
      }

      if (valueDiv.length) {
        const valSpan = valueDiv.find('span').first();
        const valText = valSpan.length ? valSpan.text().trim() : valueDiv.text().trim();
        
        if (valText && /[\d.,]+/.test(valText)) {
          try {
            vpa = parseBrNumber(valText);
            return false; // break loop
          } catch (e) { console.error('Error parsing VPA', e); }
        }
      }
    }
  });
  
  // Calculate Graham
  const graham = calculateGraham(lpa, vpa);
  
  // Extract Dividends
  const dividendsPerYear: Record<number, number> = {};
  const currentYear = new Date().getFullYear();
  const relevantYears = [currentYear - 3, currentYear - 2, currentYear - 1];
  
  const table = $('table.table-dividends-history');
  if (table.length) {
    table.find('tbody tr').each((_: number, row: any) => {
      const cells = $(row).find('td');
      if (cells.length >= 4) {
        const dateStr = $(cells[2]).text().trim();
        const valueStr = $(cells[3]).text().replace('R$', '').trim();
        
        let year: number | null = null;
        const fullDateMatch = dateStr.match(/(\d{2})\/(\d{2})\/(\d{4})/);
        if (fullDateMatch) {
          year = parseInt(fullDateMatch[3]);
        } else {
          const monthYearMatch = dateStr.match(/(\d{2})\/(\d{4})/);
          if (monthYearMatch) {
            year = parseInt(monthYearMatch[2]);
          }
        }
        
        if (year && relevantYears.includes(year)) {
          try {
            const value = parseBrNumber(valueStr);
            dividendsPerYear[year] = (dividendsPerYear[year] || 0) + value;
          } catch (e) {}
        }
      }
    });
  }
  
  const bazin = calculateBazin(dividendsPerYear);
  
  return {
    graham,
    bazin,
    error: null
  };
}
