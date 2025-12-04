// worker.ts
import { getStockData } from './scraper';
import { ApiResponse } from './types';

export default {
  async fetch(request: Request, env: any, ctx: ExecutionContext): Promise<Response> {
    // Handle CORS preflight requests
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // Route: GET /api/stock/:ticker
    const stockMatch = path.match(/^\/api\/stock\/([a-zA-Z0-9]+)$/);
    
    if (stockMatch && request.method === 'GET') {
      const ticker = stockMatch[1].toLowerCase().trim();
      
      // Cache logic
      const cacheUrl = new URL(request.url);
      const cacheKey = new Request(cacheUrl.toString(), request);
      const cache = caches.default;
      
      // Check if response is already cached
      let response = await cache.match(cacheKey);
      
      if (response) {
        console.log(`Cache hit for ${ticker}`);
        return response;
      }
      
      console.log(`Cache miss for ${ticker}, fetching data...`);
      
      try {
        const data = await getStockData(ticker);
        
        const apiResponse: ApiResponse = {
          ticker: ticker.toUpperCase(),
          data
        };
        
        // Create response with Cache-Control headers
        // Cache for 12 hours (43200 seconds)
        response = new Response(JSON.stringify(apiResponse, null, 2), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'public, max-age=43200, s-maxage=43200',
          },
        });
        
        // Store in cache (waitUntil ensures it finishes even after response is sent)
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
        
        return response;
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: error instanceof Error ? error.message : 'Internal server error'
          }),
          {
            status: 500,
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
            },
          }
        );
      }
    }

    // Route: GET / (root - API documentation)
    if (path === '/' && request.method === 'GET') {
      const docs = {
        name: 'Stock Valuation API',
        description: 'API para cálculo de valuation de ações brasileiras usando métodos Graham e Bazin',
        endpoints: {
          'GET /api/stock/:ticker': {
            description: 'Retorna dados de valuation para uma ação específica',
            example: '/api/stock/petr4',
            response: {
              ticker: 'PETR4',
              data: {
                graham: {
                  lpa: 'number (Lucro Por Ação)',
                  vpa: 'number (Valor Patrimonial por Ação)',
                  value: 'number (Preço justo pelo método Graham)'
                },
                bazin: {
                  average: 'number (Média de dividendos dos últimos 3 anos)',
                  low: 'number (Preço para yield de 10%)',
                  high: 'number (Preço para yield de 6%)'
                },
                error: 'string | null'
              }
            }
          }
        }
      };

      return new Response(JSON.stringify(docs, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          // Cache documentation for 1 hour
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    // 404 for unknown routes
    return new Response(
      JSON.stringify({ error: 'Not found' }),
      {
        status: 404,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  },
};
