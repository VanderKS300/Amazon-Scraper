# Amazon Scraper - Sistema Completo

Um sistema completo de scraping da Amazon com backend em Bun e frontend em HTML/CSS/JavaScript usando Vite.

## 🚀 Funcionalidades

- **Backend em Bun**: API robusta para scraping da Amazon
- **Frontend moderno**: Interface responsiva com Vite
- **Scraping inteligente**: Extração de dados de produtos da Amazon
- **Interface amigável**: Design moderno e responsivo
- **Resultados organizados**: Exibição clara dos produtos encontrados

## 📋 Dados Extraídos

Para cada produto encontrado, o sistema extrai:

- ✅ Título do produto
- ⭐ Avaliação (estrelas de 0 a 5)
- 📊 Número de avaliações
- 🖼️ URL da imagem do produto
- 💰 Preço (quando disponível)

## 🛠️ Tecnologias Utilizadas

### Backend
- **Bun**: Runtime JavaScript moderno
- **Express**: Framework web
- **Axios**: Cliente HTTP para requisições
- **JSDOM**: Parser HTML para extração de dados
- **TypeScript**: Tipagem estática

### Frontend
- **Vite**: Build tool moderno
- **HTML5**: Estrutura semântica
- **CSS3**: Design responsivo com variáveis CSS
- **JavaScript ES6+**: Lógica de interação
- **Fetch API**: Comunicação com backend

## 📁 Estrutura do Projeto

```
amazon-scraper/
├── amazon-scraper-backend/
│   ├── index.ts              # Servidor Express principal
│   ├── scraper.ts            # Lógica de scraping
│   ├── package.json          # Dependências do backend
│   └── tsconfig.json         # Configuração TypeScript
└── amazon-scraper-frontend/
    ├── index.html            # HTML principal
    ├── src/
    │   ├── main.js           # JavaScript principal
    │   └── style.css         # Estilos CSS
    └── package.json          # Dependências do frontend
```

## 🚀 Como Executar

### Pré-requisitos
- Node.js 18+ instalado
- Bun instalado

### Backend

1. Navegue até o diretório do backend:
```bash
cd amazon-scraper-backend
```

2. Instale as dependências:
```bash
bun install
```

3. Inicie o servidor:
```bash
bun run start
```

O backend estará rodando em `http://localhost:3001`

### Frontend

1. Navegue até o diretório do frontend:
```bash
cd amazon-scraper-frontend
```

2. Instale as dependências:
```bash
npm install
```

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

O frontend estará rodando em `http://localhost:5173`

## 📡 API Endpoints

### GET /
- **Descrição**: Health check da API
- **Resposta**: Informações sobre a API

### GET /api/test
- **Descrição**: Teste de conectividade
- **Resposta**: Status da API

### GET /api/scrape?keyword=palavra-chave
- **Descrição**: Endpoint principal de scraping
- **Parâmetros**: 
  - `keyword` (obrigatório): Palavra-chave para busca
- **Resposta**: JSON com produtos encontrados

#### Exemplo de Resposta:
```json
{
  "success": true,
  "keyword": "smartphone",
  "totalProducts": 20,
  "products": [
    {
      "title": "Smartphone Samsung Galaxy...",
      "rating": 4.5,
      "reviewCount": 1250,
      "imageUrl": "https://...",
      "price": "R$ 899,00"
    }
  ],
  "timestamp": "2025-08-06T23:12:49.259Z"
}
```

## 🎨 Características do Design

- **Design Responsivo**: Funciona em desktop e mobile
- **Cores Modernas**: Paleta inspirada na Amazon
- **Animações Suaves**: Transições e micro-interações
- **Estados de Loading**: Feedback visual durante operações
- **Tratamento de Erros**: Mensagens claras de erro
- **Acessibilidade**: Estrutura semântica e navegação por teclado

## 🔧 Funcionalidades Técnicas

### Backend
- **CORS habilitado**: Permite requisições do frontend
- **Headers de navegador**: Simula navegador real para evitar bloqueios
- **Múltiplos seletores**: Estratégia robusta de extração de dados
- **Tratamento de erros**: Logs detalhados e respostas estruturadas
- **Timeout configurado**: Evita travamentos em requisições lentas

### Frontend
- **Busca em tempo real**: Interface responsiva
- **Botões de exemplo**: Facilita testes rápidos
- **Grid responsivo**: Layout adaptável
- **Estados visuais**: Loading, sucesso, erro
- **Validação de entrada**: Verificação de dados antes do envio

## 🧪 Testes Realizados

✅ **Backend**
- Servidor iniciando corretamente
- Endpoint de teste respondendo
- Scraping funcionando com diferentes palavras-chave
- Tratamento de erros adequado

✅ **Frontend**
- Interface carregando corretamente
- Integração com backend funcionando
- Busca por "smartphone" - 20 produtos encontrados
- Busca por "notebook" - 20 produtos encontrados
- Design responsivo verificado

## 📝 Notas Importantes

- O scraping é feito na Amazon Brasil (amazon.com.br)
- O sistema respeita os limites de requisições
- Headers são configurados para simular navegador real
- Múltiplos seletores garantem robustez na extração
- Interface otimizada para experiência do usuário

## 🚀 Próximos Passos

- Implementar cache de resultados
- Adicionar filtros de busca
- Implementar paginação
- Adicionar mais fontes de dados
- Melhorar algoritmos de extração

---

**Desenvolvido com ❤️ usando Bun + Vite**

