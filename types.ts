// types.ts
export interface GrahamValuation {
  lpa?: number;
  vpa?: number;
  value?: number;
}

export interface BazinValuation {
  average?: number;
  low?: number;
  high?: number;
}

export interface StockData {
  graham: GrahamValuation;
  bazin: BazinValuation;
  error: string | null;
}

export interface ApiResponse {
  ticker: string;
  data: StockData;
}
