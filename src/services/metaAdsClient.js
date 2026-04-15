// ============================================
// services/metaAdsClient.js
// Cliente para consumir Meta Ads API desde frontend
// ============================================

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/meta';

/**
 * Cliente centralizado para Meta Ads API
 */
class MetaAdsClient {
  constructor(baseUrl = API_BASE_URL) {
    this.baseUrl = baseUrl;
    this.cache = new Map();
    this.cacheTTL = 5 * 60 * 1000; // 5 minutos
  }

  /**
   * Realizar fetch con manejo de errores
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      console.log(`[API] ${options.method || 'GET'} ${endpoint}`);
      
      const response = await fetch(url, {
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('meta_api_token')}`,
          ...options.headers
        },
        body: options.body ? JSON.stringify(options.body) : undefined
      });

      if (!response.ok) {
        const error = await response.json();
        
        if (response.status === 401 && error.code === 'TOKEN_EXPIRED') {
          throw new Error('META_TOKEN_EXPIRED');
        }
        
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`[API ERROR] ${error.message}`);
      throw error;
    }
  }

  /**
   * GET - Obtener campañas
   */
  async getCampaigns(account = 'aromatex_b2c') {
    const cacheKey = `campaigns_${account}`;
    
    // Verificar caché local
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      if (Date.now() - cached.timestamp < this.cacheTTL) {
        console.log(`[CACHE] Hit para ${cacheKey}`);
        return cached.data;
      }
    }

    const data = await this.request(`/campaigns?account=${account}`);
    
    // Guardar en caché
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });

    return data;
  }

  /**
   * GET - Obtener Ad Sets de campaña
   */
  async getAdSetsByCampaign(campaignId) {
    const cacheKey = `adsets_${campaignId}`;
    
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      if (Date.now() - cached.timestamp < this.cacheTTL) {
        return cached.data;
      }
    }

    const data = await this.request(`/campaigns/${campaignId}/adsets`);
    this.cache.set(cacheKey, { data, timestamp: Date.now() });
    return data;
  }

  /**
   * GET - Obtener Ads (creativos) de Ad Set
   */
  async getAdsByAdSet(adsetId) {
    const cacheKey = `ads_${adsetId}`;
    
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      if (Date.now() - cached.timestamp < this.cacheTTL) {
        return cached.data;
      }
    }

    const data = await this.request(`/adsets/${adsetId}/ads`);
    this.cache.set(cacheKey, { data, timestamp: Date.now() });
    return data;
  }

  /**
   * GET - Obtener métricas consolidadas
   */
  async getMetrics(account = 'aromatex_b2c', since = null, until = null) {
    let endpoint = `/metrics?account=${account}`;
    
    if (since) endpoint += `&since=${since}`;
    if (until) endpoint += `&until=${until}`;

    return await this.request(endpoint);
  }

  /**
   * GET - Análisis de creativos
   */
  async getCreativePerformance(account = 'aromatex_b2c') {
    return await this.request(`/creative-performance?account=${account}`);
  }

  /**
   * GET - Reporte Marketinsito (análisis IA)
   */
  async getMarketinsitoReport(account = 'aromatex_b2c') {
    return await this.request(`/marketinsito-report?account=${account}`);
  }

  /**
   * POST - Forzar sincronización
   */
  async refreshData(account = 'aromatex_b2c', clearCache = false) {
    // Limpiar caché local
    if (clearCache) {
      this.cache.clear();
    }

    const data = await this.request('/refresh', {
      method: 'POST',
      body: { account, clear_cache: clearCache }
    });

    return data;
  }

  /**
   * GET - Verificar salud de API
   */
  async checkHealth() {
    return await this.request('/health');
  }

  /**
   * Limpiar caché
   */
  clearCache(key = null) {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
  }
}

// Exportar instancia singleton
export const metaAdsClient = new MetaAdsClient();

export default MetaAdsClient;
