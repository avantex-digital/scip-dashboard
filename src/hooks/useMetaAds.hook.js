// ============================================
// hooks/useMetaAds.js
// React Hook para integración Meta Ads API
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { metaAdsClient } from '../services/metaAdsClient';

/**
 * Hook para obtener campañas y métricas
 */
export function useCampaigns(account = 'aromatex_b2c') {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await metaAdsClient.getCampaigns(account);
      setCampaigns(data.data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching campaigns:', err);
    } finally {
      setLoading(false);
    }
  }, [account]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  return { campaigns, loading, error, refetch: fetchCampaigns };
}

/**
 * Hook para obtener Ad Sets
 */
export function useAdSets(campaignId) {
  const [adsets, setAdsets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAdSets = useCallback(async () => {
    if (!campaignId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await metaAdsClient.getAdSetsByCampaign(campaignId);
      setAdsets(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [campaignId]);

  useEffect(() => {
    fetchAdSets();
  }, [fetchAdSets]);

  return { adsets, loading, error };
}

/**
 * Hook para obtener Ads (creativos)
 */
export function useAds(adsetId) {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAds = useCallback(async () => {
    if (!adsetId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await metaAdsClient.getAdsByAdSet(adsetId);
      setAds(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [adsetId]);

  useEffect(() => {
    fetchAds();
  }, [fetchAds]);

  return { ads, loading, error };
}

/**
 * Hook para obtener métricas consolidadas
 */
export function useMetrics(account = 'aromatex_b2c', dateRange = null) {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await metaAdsClient.getMetrics(
        account,
        dateRange?.since,
        dateRange?.until
      );
      setMetrics(data.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [account, dateRange]);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  return { metrics, loading, error, refetch: fetchMetrics };
}

/**
 * Hook para reporte Marketinsito
 */
export function useMarketinsitoReport(account = 'aromatex_b2c') {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await metaAdsClient.getMarketinsitoReport(account);
      setReport(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [account]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  return { report, loading, error, refetch: fetchReport };
}

/**
 * Hook para análisis de creativos
 */
export function useCreativePerformance(account = 'aromatex_b2c') {
  const [creatives, setCreatives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCreatives = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await metaAdsClient.getCreativePerformance(account);
      setCreatives(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [account]);

  useEffect(() => {
    fetchCreatives();
  }, [fetchCreatives]);

  return { creatives, loading, error, refetch: fetchCreatives };
}

/**
 * Hook para sincronización manual
 */
export function useMetaSync() {
  const [syncing, setSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(null);

  const sync = useCallback(async (account = 'aromatex_b2c', clearCache = false) => {
    setSyncing(true);
    
    try {
      const data = await metaAdsClient.refreshData(account, clearCache);
      setLastSyncTime(new Date());
      console.log('[SYNC] Completado:', data);
      return data;
    } catch (err) {
      console.error('[SYNC ERROR]:', err.message);
      throw err;
    } finally {
      setSyncing(false);
    }
  }, []);

  return { sync, syncing, lastSyncTime };
}

// ============================================
// EJEMPLO DE USO EN COMPONENTE
// ============================================

/**
 * Ejemplo: Componente Dashboard que usa los hooks
 */
export function DashboardExample() {
  const [account, setAccount] = useState('aromatex_b2c');
  
  // Usar hooks
  const { campaigns, loading: campaignsLoading, refetch: refetchCampaigns } = useCampaigns(account);
  const { metrics, refetch: refetchMetrics } = useMetrics(account);
  const { report, refetch: refetchReport } = useMarketinsitoReport(account);
  const { sync, syncing } = useMetaSync();

  const handleRefresh = async () => {
    try {
      await sync(account, true);
      await refetchCampaigns();
      await refetchMetrics();
      await refetchReport();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  if (campaignsLoading) {
    return <div>Cargando campañas...</div>;
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>Dashboard SCIP</h1>
      
      {/* Selector de cuenta */}
      <div style={{ marginBottom: '20px' }}>
        <label>Unidad de Negocio: </label>
        <select value={account} onChange={(e) => setAccount(e.target.value)}>
          <option value="aromatex_b2c">Aromatex B2C</option>
          <option value="aromatex_b2b">Aromatex B2B</option>
          <option value="weldu">Weldu</option>
        </select>
      </div>

      {/* Botón refresh */}
      <button 
        onClick={handleRefresh}
        disabled={syncing}
        style={{
          padding: '10px 20px',
          marginBottom: '20px',
          backgroundColor: '#0821A8',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: syncing ? 'not-allowed' : 'pointer'
        }}
      >
        {syncing ? '🔄 Sincronizando...' : '🔄 Actualizar Datos'}
      </button>

      {/* Métricas KPI */}
      {metrics && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(4, 1fr)', 
          gap: '20px',
          marginBottom: '30px'
        }}>
          <KPICard 
            title="Gasto Total" 
            value={`$${metrics.spend.toFixed(2)}`}
          />
          <KPICard 
            title="Conversiones" 
            value={metrics.conversions}
          />
          <KPICard 
            title="ROAS Promedio" 
            value={metrics.roas.toFixed(2)}
          />
          <KPICard 
            title="CPA Promedio" 
            value={`$${metrics.cpa.toFixed(2)}`}
          />
        </div>
      )}

      {/* Lista de campañas */}
      <h2>Campañas ({campaigns.length})</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#f0f0f0' }}>
            <th style={{ padding: '10px', textAlign: 'left' }}>Nombre</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Estado</th>
            <th style={{ padding: '10px', textAlign: 'right' }}>Gasto</th>
            <th style={{ padding: '10px', textAlign: 'right' }}>Conversiones</th>
            <th style={{ padding: '10px', textAlign: 'right' }}>ROAS</th>
            <th style={{ padding: '10px', textAlign: 'right' }}>CPA</th>
          </tr>
        </thead>
        <tbody>
          {campaigns.map(campaign => {
            const m = campaign.metrics || {};
            return (
              <tr key={campaign.id} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: '10px' }}>{campaign.name}</td>
                <td style={{ padding: '10px' }}>{campaign.status}</td>
                <td style={{ padding: '10px', textAlign: 'right' }}>${m.spend?.toFixed(2) || 0}</td>
                <td style={{ padding: '10px', textAlign: 'right' }}>{m.conversions || 0}</td>
                <td style={{ padding: '10px', textAlign: 'right' }}>
                  <span style={{
                    color: m.roas >= 2 ? '#00B050' : m.roas >= 1 ? '#FFC000' : '#C5504D'
                  }}>
                    {m.roas?.toFixed(2) || 0}x
                  </span>
                </td>
                <td style={{ padding: '10px', textAlign: 'right' }}>${m.cpa?.toFixed(2) || 0}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Reporte Marketinsito */}
      {report && (
        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
          <h2>📊 Reporte Marketinsito IA</h2>
          <p>Alertas críticas: <strong style={{ color: '#C5504D' }}>{report.summary.critical_alerts.length}</strong></p>
          <p>Alertas alta prioridad: <strong style={{ color: '#FF9500' }}>{report.summary.high_priority_alerts.length}</strong></p>
        </div>
      )}
    </div>
  );
}

/**
 * Componente KPI Card auxiliar
 */
function KPICard({ title, value }) {
  return (
    <div style={{
      padding: '20px',
      backgroundColor: '#ffffff',
      border: '1px solid #e0e0e0',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    }}>
      <div style={{ color: '#666', fontSize: '12px', marginBottom: '5px' }}>
        {title}
      </div>
      <div style={{ fontSize: '24px', fontWeight: '700', color: '#0821A8' }}>
        {value}
      </div>
    </div>
  );
}
