import './style.css'

// Configuração da API
const API_BASE_URL = 'http://localhost:3001';

// Elementos do DOM
const searchForm = document.getElementById('search-form');
const keywordInput = document.getElementById('keyword-input');
const searchBtn = document.getElementById('search-btn');
const resultsSection = document.getElementById('results-section');
const loadingSection = document.getElementById('loading-section');
const errorSection = document.getElementById('error-section');
const resultsTitle = document.getElementById('results-title');
const resultsCount = document.getElementById('results-count');
const productsGrid = document.getElementById('products-grid');
const errorMessage = document.getElementById('error-message');
const retryBtn = document.getElementById('retry-btn');
const exampleBtns = document.querySelectorAll('.example-btn');

// Estado da aplicação
let currentKeyword = '';
let isLoading = false;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  initializeEventListeners();
  checkAPIConnection();
});

// Event listeners
function initializeEventListeners() {
  // Formulário de busca
  searchForm.addEventListener('submit', handleSearch);
  
  // Botões de exemplo
  exampleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const keyword = btn.dataset.keyword;
      keywordInput.value = keyword;
      handleSearch(new Event('submit'));
    });
  });
  
  // Botão de retry
  retryBtn.addEventListener('click', () => {
    if (currentKeyword) {
      performSearch(currentKeyword);
    }
  });
  
  // Enter no input
  keywordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch(new Event('submit'));
    }
  });
}

// Verificar conexão com a API
async function checkAPIConnection() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/test`);
    if (!response.ok) {
      throw new Error('API não está respondendo');
    }
    console.log('✅ Conexão com API estabelecida');
  } catch (error) {
    console.warn('⚠️ Não foi possível conectar com a API:', error.message);
    showError('Não foi possível conectar com o servidor. Verifique se o backend está rodando.');
  }
}

// Manipular envio do formulário
function handleSearch(event) {
  event.preventDefault();
  
  if (isLoading) return;
  
  const keyword = keywordInput.value.trim();
  
  if (!keyword) {
    keywordInput.focus();
    return;
  }
  
  if (keyword.length < 2) {
    showError('A palavra-chave deve ter pelo menos 2 caracteres');
    return;
  }
  
  currentKeyword = keyword;
  performSearch(keyword);
}

// Realizar busca
async function performSearch(keyword) {
  try {
    setLoadingState(true);
    hideAllSections();
    showSection(loadingSection);
    
    console.log(`🔍 Buscando produtos para: "${keyword}"`);
    
    const response = await fetch(`${API_BASE_URL}/api/scrape?keyword=${encodeURIComponent(keyword)}`);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Erro ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Erro desconhecido na busca');
    }
    
    console.log(`✅ Encontrados ${data.products.length} produtos`);
    displayResults(data);
    
  } catch (error) {
    console.error('❌ Erro na busca:', error);
    showError(error.message);
  } finally {
    setLoadingState(false);
  }
}

// Exibir resultados
function displayResults(data) {
  const { keyword, products, totalProducts } = data;
  
  hideAllSections();
  
  // Atualizar título e contador
  resultsTitle.textContent = `Resultados para "${keyword}"`;
  resultsCount.textContent = `${totalProducts} produto${totalProducts !== 1 ? 's' : ''} encontrado${totalProducts !== 1 ? 's' : ''}`;
  
  // Limpar grid anterior
  productsGrid.innerHTML = '';
  
  if (products.length === 0) {
    showNoResults(keyword);
    return;
  }
  
  // Criar cards dos produtos
  products.forEach((product, index) => {
    const productCard = createProductCard(product, index);
    productsGrid.appendChild(productCard);
  });
  
  showSection(resultsSection);
}

// Criar card do produto
function createProductCard(product, index) {
  const card = document.createElement('div');
  card.className = 'product-card';
  card.style.animationDelay = `${index * 0.1}s`;
  
  const imageUrl = product.imageUrl || '/placeholder-image.png';
  const title = product.title || 'Título não disponível';
  const rating = product.rating || 0;
  const reviewCount = product.reviewCount || 0;
  const price = product.price || '';
  
  card.innerHTML = `
    <img 
      src="${imageUrl}" 
      alt="${title}"
      class="product-image"
      onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0xMDAgNzBDOTQuNDc3MiA3MCA5MCA3NC40NzcyIDkwIDgwVjEyMEM5MCA5NC40NzcyIDk0LjQ3NzIgOTAgMTAwIDkwSDEwMEMxMDUuNTIzIDkwIDExMCA5NC40NzcyIDExMCAxMDBWMTIwQzExMCAxMjUuNTIzIDEwNS41MjMgMTMwIDEwMCAxMzBIOTBWMTQwSDExMEMxMTYuNjI3IDE0MCAxMjIgMTM0LjYyNyAxMjIgMTI4VjEwMkMxMjIgOTUuMzczIDExNi42MjcgOTAgMTEwIDkwSDEwMFY3MFoiIGZpbGw9IiNDQ0NDQ0MiLz4KPC9zdmc+'"
    />
    <h4 class="product-title">${title}</h4>
    <div class="product-rating">
      <div class="stars">
        ${generateStars(rating)}
      </div>
      <span class="rating-text">${rating > 0 ? rating.toFixed(1) : 'N/A'}</span>
    </div>
    ${reviewCount > 0 ? `<div class="product-reviews">${formatNumber(reviewCount)} avaliações</div>` : ''}
    ${price ? `<div class="product-price">${price}</div>` : ''}
  `;
  
  return card;
}

// Gerar estrelas de avaliação
function generateStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  
  let starsHTML = '';
  
  // Estrelas cheias
  for (let i = 0; i < fullStars; i++) {
    starsHTML += '<span class="star">★</span>';
  }
  
  // Meia estrela
  if (hasHalfStar) {
    starsHTML += '<span class="star">☆</span>';
  }
  
  // Estrelas vazias
  for (let i = 0; i < emptyStars; i++) {
    starsHTML += '<span class="star empty">☆</span>';
  }
  
  return starsHTML;
}

// Formatar números
function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

// Exibir mensagem de nenhum resultado
function showNoResults(keyword) {
  productsGrid.innerHTML = `
    <div style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
      <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
      <h3 style="color: var(--secondary-color); margin-bottom: 0.5rem;">Nenhum produto encontrado</h3>
      <p style="color: var(--text-secondary);">Tente buscar por "${keyword}" com termos diferentes</p>
    </div>
  `;
  
  showSection(resultsSection);
}

// Exibir erro
function showError(message) {
  hideAllSections();
  errorMessage.textContent = message;
  showSection(errorSection);
}

// Controlar estado de loading
function setLoadingState(loading) {
  isLoading = loading;
  searchBtn.disabled = loading;
  
  if (loading) {
    searchBtn.classList.add('loading');
  } else {
    searchBtn.classList.remove('loading');
  }
}

// Utilitários de seção
function hideAllSections() {
  resultsSection.classList.add('hidden');
  loadingSection.classList.add('hidden');
  errorSection.classList.add('hidden');
}

function showSection(section) {
  section.classList.remove('hidden');
}

// Exportar funções para debug (opcional)
window.amazonScraper = {
  performSearch,
  checkAPIConnection,
  API_BASE_URL
};

