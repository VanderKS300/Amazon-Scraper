import axios from 'axios';
import { JSDOM } from 'jsdom';

export interface ProductData {
  title: string;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  price?: string;
}

export async function scrapeAmazonProducts(keyword: string): Promise<ProductData[]> {
  try {
    // Configurar headers para simular um navegador real
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
      'Accept-Encoding': 'gzip, deflate, br',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
    };

    // Construir URL de busca da Amazon Brasil
    const searchUrl = `https://www.amazon.com.br/s?k=${encodeURIComponent(keyword)}&ref=sr_pg_1`;
    
    console.log(`Fazendo scraping da URL: ${searchUrl}`);
    
    // Fazer requisição para a Amazon
    const response = await axios.get(searchUrl, { 
      headers,
      timeout: 10000,
      maxRedirects: 5
    });

    // Analisar HTML com JSDOM
    const dom = new JSDOM(response.data);
    const document = dom.window.document;

    const products: ProductData[] = [];

    // Seletores para produtos da Amazon (podem variar)
    const productSelectors = [
      '[data-component-type="s-search-result"]',
      '.s-result-item',
      '[data-asin]:not([data-asin=""])'
    ];

    let productElements: Element[] = [];
    
    // Tentar diferentes seletores
    for (const selector of productSelectors) {
      productElements = Array.from(document.querySelectorAll(selector));
      if (productElements.length > 0) {
        console.log(`Encontrados ${productElements.length} produtos usando seletor: ${selector}`);
        break;
      }
    }

    if (productElements.length === 0) {
      console.log('Nenhum produto encontrado com os seletores padrão. Tentando seletores alternativos...');
      // Fallback para seletores mais genéricos
      productElements = Array.from(document.querySelectorAll('.s-card-container, .sg-col-inner'));
    }

    // Extrair dados de cada produto
    for (let i = 0; i < Math.min(productElements.length, 20); i++) {
      const element = productElements[i];
      
      try {
        // Extrair título
        const titleSelectors = [
          'h2 a span',
          '.s-size-mini span',
          '[data-cy="title-recipe-title"]',
          'h2 span',
          '.a-text-normal'
        ];
        
        let title = '';
        for (const selector of titleSelectors) {
          const titleElement = element.querySelector(selector);
          if (titleElement?.textContent?.trim()) {
            title = titleElement.textContent.trim();
            break;
          }
        }

        if (!title) continue;

        // Extrair avaliação (estrelas)
        let rating = 0;
        const ratingSelectors = [
          '.a-icon-alt',
          '[aria-label*="estrela"]',
          '[aria-label*="star"]',
          '.a-star-mini .a-icon-alt'
        ];

        for (const selector of ratingSelectors) {
          const ratingElement = element.querySelector(selector);
          if (ratingElement) {
            const ratingText = ratingElement.getAttribute('aria-label') || ratingElement.textContent || '';
            const ratingMatch = ratingText.match(/(\d+(?:,\d+)?)/);
            if (ratingMatch) {
              rating = parseFloat(ratingMatch[1].replace(',', '.'));
              break;
            }
          }
        }

        // Extrair número de avaliações
        let reviewCount = 0;
        const reviewSelectors = [
          '.a-size-base',
          '[aria-label*="avaliações"]',
          '[aria-label*="reviews"]',
          '.a-link-normal'
        ];

        for (const selector of reviewSelectors) {
          const reviewElements = element.querySelectorAll(selector);
          for (const reviewElement of reviewElements) {
            const reviewText = reviewElement.textContent || '';
            const reviewMatch = reviewText.match(/(\d+(?:\.\d+)*)/);
            if (reviewMatch && reviewText.includes('avalia') || reviewText.includes('review')) {
              reviewCount = parseInt(reviewMatch[1].replace(/\./g, ''));
              break;
            }
          }
          if (reviewCount > 0) break;
        }

        // Extrair URL da imagem
        let imageUrl = '';
        const imageSelectors = [
          '.s-image',
          'img[data-src]',
          'img[src]',
          '.a-dynamic-image'
        ];

        for (const selector of imageSelectors) {
          const imageElement = element.querySelector(selector) as HTMLImageElement;
          if (imageElement) {
            imageUrl = imageElement.getAttribute('data-src') || 
                      imageElement.getAttribute('src') || 
                      imageElement.getAttribute('data-a-dynamic-image') || '';
            
            // Limpar URL da imagem se necessário
            if (imageUrl && imageUrl.startsWith('data:image')) {
              continue; // Pular imagens base64
            }
            if (imageUrl) break;
          }
        }

        // Extrair preço (opcional)
        let price = '';
        const priceSelectors = [
          '.a-price-whole',
          '.a-price .a-offscreen',
          '.a-price-symbol',
          '.a-text-price'
        ];

        for (const selector of priceSelectors) {
          const priceElement = element.querySelector(selector);
          if (priceElement?.textContent?.trim()) {
            price = priceElement.textContent.trim();
            break;
          }
        }

        // Adicionar produto se tiver dados mínimos
        if (title && (rating > 0 || reviewCount > 0 || imageUrl)) {
          products.push({
            title,
            rating,
            reviewCount,
            imageUrl,
            price
          });
        }

      } catch (error) {
        console.error(`Erro ao processar produto ${i}:`, error);
        continue;
      }
    }

    console.log(`Extraídos ${products.length} produtos com sucesso`);
    return products;

  } catch (error) {
    console.error('Erro no scraping da Amazon:', error);
    throw new Error(`Falha no scraping: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}

