# Stock Valuation API - Cloudflare Worker

API simples para cálculo de valuation de ações brasileiras usando os métodos Graham e Bazin.

## 🚀 Funcionalidades

- **Método Graham**: Calcula o preço justo usando a fórmula √(22.5 × LPA × VPA)
- **Método Bazin**: Calcula preços baseados em dividend yield (6% e 10%)
- **Scraping automático**: Extrai dados do investidor10.com.br
- **API REST**: Endpoints simples e fáceis de usar
- **CORS habilitado**: Pode ser usado de qualquer frontend

## 📋 Pré-requisitos

- Node.js 16 ou superior
- Conta Cloudflare (gratuita)
- npm ou yarn

## 🔧 Instalação

1. Instale as dependências:

```bash
npm install
```

2. Faça login no Cloudflare (primeira vez):

```bash
npx wrangler login
```

## 💻 Desenvolvimento Local

Execute o worker localmente:

```bash
npm run dev
```

O servidor estará disponível em `http://localhost:8787`

## 📡 Endpoints da API

### GET /

Retorna a documentação da API.

**Exemplo:**

```bash
curl http://localhost:8787/
```

### GET /api/stock/:ticker

Retorna dados de valuation para uma ação específica.

**Parâmetros:**

- `ticker`: Código da ação (ex: petr4, vale3, itub4)

**Exemplo:**

```bash
curl http://localhost:8787/api/stock/petr4
```

**Resposta:**

```json
{
  "ticker": "PETR4",
  "data": {
    "graham": {
      "lpa": 5.23,
      "vpa": 28.45,
      "value": 38.56
    },
    "bazin": {
      "average": 2.15,
      "low": 21.5,
      "high": 35.83
    },
    "error": null
  }
}
```

## 🚀 Deploy para Cloudflare

1. Deploy para produção:

```bash
npm run deploy
```

2. Após o deploy, você receberá uma URL como:

```
https://stock-valuation-api.your-subdomain.workers.dev
```

3. Teste a API em produção:

```bash
curl https://stock-valuation-api.your-subdomain.workers.dev/api/stock/petr4
```

## 📊 Métodos de Valuation

### Método Graham

Calcula o preço justo de uma ação usando:

- **LPA** (Lucro Por Ação)
- **VPA** (Valor Patrimonial por Ação)
- **Fórmula**: √(22.5 × LPA × VPA)

### Método Bazin

Calcula preços baseados em dividendos:

- **Média**: Média de dividendos dos últimos 3 anos
- **Preço Baixo**: Para yield de 10% (conservador)
- **Preço Alto**: Para yield de 6% (moderado)

## 🔍 Monitoramento

Visualize logs em tempo real:

```bash
npm run tail
```

## ⚙️ Configuração

Edite `wrangler.toml` para personalizar:

- Nome do worker
- Rotas customizadas
- Variáveis de ambiente

## 📝 Estrutura do Projeto

```
.
├── worker.ts          # Worker principal com roteamento
├── scraper.ts         # Lógica de scraping
├── calculator.ts      # Cálculos de valuation
├── types.ts           # Definições TypeScript
├── wrangler.toml      # Configuração Cloudflare
├── tsconfig.json      # Configuração TypeScript
└── package.json       # Dependências
```

## 🌐 Uso em Frontend

```javascript
// Exemplo com fetch
async function getStockValuation(ticker) {
  const response = await fetch(
    `https://your-worker.workers.dev/api/stock/${ticker}`
  );
  const data = await response.json();
  return data;
}

// Uso
const valuation = await getStockValuation("petr4");
console.log("Preço Graham:", valuation.data.graham.value);
console.log("Preço Bazin (baixo):", valuation.data.bazin.low);
```

## ⚠️ Limitações

- Cloudflare Workers têm limite de CPU time
- O scraping depende da estrutura HTML do investidor10.com.br
- Respeite os termos de uso do site fonte

## 📄 Licença

MIT

## 🤝 Contribuindo

Sinta-se livre para abrir issues ou pull requests!
