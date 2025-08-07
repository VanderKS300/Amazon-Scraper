import express from 'express';
import { scrapeAmazonProducts, ProductData } from './scraper';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware para CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Middleware para parsing JSON
app.use(express.json());

// Endpoint de health check
app.get('/', (req, res) => {
  res.json({ 
    message: 'Amazon Scraper API está funcionando!',
    endpoints: {
      scrape: '/api/scrape?keyword=sua-palavra-chave'
    }
  });
});

// Endpoint principal de scraping
app.get('/api/scrape', async (req, res) => {
  try {
    const keyword = req.query.keyword as string;
    
    if (!keyword) {
      return res.status(400).json({
        error: 'Parâmetro "keyword" é obrigatório',
        example: '/api/scrape?keyword=smartphone'
      });
    }

    if (keyword.length < 2) {
      return res.status(400).json({
        error: 'Palavra-chave deve ter pelo menos 2 caracteres'
      });
    }

    console.log(`Iniciando scraping para palavra-chave: "${keyword}"`);
    
    // Fazer scraping
    const products = await scrapeAmazonProducts(keyword);
    
    // Retornar resultados
    res.json({
      success: true,
      keyword,
      totalProducts: products.length,
      products,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro no endpoint de scraping:', error);
    
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor',
      message: error instanceof Error ? error.message : 'Erro desconhecido',
      timestamp: new Date().toISOString()
    });
  }
});

// Endpoint para testar conectividade
app.get('/api/test', (req, res) => {
  res.json({
    message: 'API está funcionando corretamente',
    timestamp: new Date().toISOString(),
    server: 'Bun + Express'
  });
});

// Middleware para rotas não encontradas
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint não encontrado',
    availableEndpoints: [
      'GET /',
      'GET /api/scrape?keyword=palavra-chave',
      'GET /api/test'
    ]
  });
});

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📡 Acesse: http://localhost:${PORT}`);
  console.log(`🔍 Teste o scraping: http://localhost:${PORT}/api/scrape?keyword=smartphone`);
});

export default app;

