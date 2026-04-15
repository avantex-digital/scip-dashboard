import React, { useState, useEffect } from 'react';
import './DashboardStyle.css';

const USERS = [
  { email: 'raulmendoza@grupoavantex.com', password: '123456', role: 'admin', name: 'Raúl Mendoza' },
  { email: 'jessicasantin@grupoavantex.com', password: '123456', role: 'marketing', name: 'Jessica Santín' },
  { email: 'andrearodriguez@grupoavantex.com', password: '123456', role: 'marketing', name: 'Andrea Rodríguez' },
  { email: 'andreszambrano@grupoavantex.com', password: '123456', role: 'direccion', name: 'Andrés Zambrano' },
  { email: 'alanaziz@grupoavantex.com', password: '123456', role: 'direccion', name: 'Alan Aziz' }
];

export function DashboardMetaAds() {
  const [user, setUser] = useState(null);
  const [platform, setPlatform] = useState('meta');
  const [account, setAccount] = useState('aromatex_b2c');
  const [activeSection, setActiveSection] = useState('dashboard');
  const [campaigns, setCampaigns] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [dateRange, setDateRange] = useState('30days');

  useEffect(() => {
    const savedUser = localStorage.getItem('scip_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  useEffect(() => {
    if (platform === 'meta') {
      setAccount('aromatex_b2c');
    } else {
      setAccount('pestex_nl');
    }
  }, [platform]);

  useEffect(() => {
    fetchData();
  }, [account, platform]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const baseUrl = platform === 'meta' ? '/api/meta' : '/api/google';
      const url = `${baseUrl}/campaigns?account=${account}`;
      
      const response = await fetch(url);
      const data = await response.json();

      if (data.data) {
        setCampaigns(data.data);
        calculateMetrics(data.data);
      } else {
        setError('No data available');
      }
    } catch (err) {
      setError(err.message);
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateMetrics = (campData) => {
    if (!campData || campData.length === 0) {
      setMetrics(null);
      return;
    }

    const spend = campData.reduce((sum, c) => sum + (c.metrics?.spend || 0), 0);
    const conversions = campData.reduce((sum, c) => sum + (c.metrics?.conversions || 0), 0);
    const roas = campData.reduce((sum, c) => sum + (c.metrics?.roas || 0), 0) / campData.length;
    const cpa = spend / conversions || 0;

    setMetrics({
      spend: spend.toFixed(2),
      conversions,
      roas: roas.toFixed(2),
      cpa: cpa.toFixed(2)
    });
  };

  const handleLogin = (email, password) => {
    const foundUser = USERS.find(u => u.email === email && u.password === password);
    if (foundUser) {
      localStorage.setItem('scip_user', JSON.stringify(foundUser));
      setUser(foundUser);
    } else {
      alert('Credenciales incorrectas');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('scip_user');
    setUser(null);
  };

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const metaAccounts = [
    { id: 'aromatex_b2c', name: 'Aromatex B2C', icon: '🛍️' },
    { id: 'aromatex_b2b', name: 'Aromatex B2B', icon: '🏢' },
    { id: 'weldu', name: 'Weldu', icon: '🏠' }
  ];

  const googleAccounts = [
    { id: 'pestex_nl', name: 'Pestex NL', icon: '🐛' },
    { id: 'aromatex_home', name: 'Aromatex Home', icon: '🏠' },
    { id: 'aromatex_business', name: 'Aromatex Business', icon: '💼' },
    { id: 'weldex', name: 'Weldex', icon: '⚙️' }
  ];

  const accounts = platform === 'meta' ? metaAccounts : googleAccounts;

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'campaigns', label: 'Campañas', icon: '📋' },
    { id: 'creatives', label: 'Creativos', icon: '🎨' },
    { id: 'funnel', label: 'Funnel Analytics', icon: '🔀' },
    { id: 'attribution', label: 'Post-Clic', icon: '📍' },
    { id: 'recommendations', label: 'Recomendaciones', icon: '💡' },
    { id: 'notes', label: 'Notas', icon: '📝' },
    ...(user.role === 'admin' ? [{ id: 'performance', label: 'Vendedores', icon: '👤' }] : []),
    { id: 'alerts', label: 'Alertas', icon: '⚠️' },
    { id: 'whatsapp-config', label: 'WhatsApp Alertas', icon: '📱' },
    { id: 'reports', label: 'Reportes', icon: '📈' }
  ];

  const getAccountName = () => {
    const acc = accounts.find(a => a.id === account);
    return acc?.name || account;
  };

  return (
    <div className="app-layout">
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="logo-section">
            <div className="logo-avantex">AVANTEX</div>
            <div className="logo-scip">📊 SCIP</div>
          </div>
          <p className="tagline">Control Publitario</p>
        </div>

        <div className="platform-toggle">
          <button
            className={`toggle-btn ${platform === 'meta' ? 'active' : ''}`}
            onClick={() => setPlatform('meta')}
          >
            📱 Meta
          </button>
          <button
            className={`toggle-btn ${platform === 'google' ? 'active' : ''}`}
            onClick={() => setPlatform('google')}
          >
            🔍 Google
          </button>
        </div>

        <nav className="sidebar-nav">
          {navigationItems.map(item => (
            <button
              key={item.id}
              className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => setActiveSection(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="avatar">👤</div>
            <div className="user-details">
              <p className="user-name">{user.name}</p>
              <p className="user-role">{user.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </div>

      <div className="main-content">
        <div className="top-header">
          <div className="header-left">
            <div className="header-logo">AVANTEX</div>
            <div>
              <h1>Sistema Centralizado de Inteligencia Publitaria</h1>
              <p className="breadcrumb">
                {platform === 'meta' ? '📱 Meta Ads' : '🔍 Google Ads'} / {getAccountName()}
              </p>
            </div>
          </div>
          <div className="header-right">
            <div className="date-range-filter">
              <label>Período:</label>
              <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
                <option value="7days">Últimos 7 días</option>
                <option value="30days">Últimos 30 días</option>
                <option value="90days">Últimos 90 días</option>
                <option value="custom">Personalizado</option>
              </select>
            </div>
            <div className="account-selector">
              <label>Cuenta:</label>
              <select value={account} onChange={(e) => setAccount(e.target.value)}>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {acc.icon} {acc.name}
                  </option>
                ))}
              </select>
            </div>
            <button onClick={fetchData} disabled={loading} className="btn-refresh-header">
              {loading ? '🔄' : '🔄 Actualizar'}
            </button>
            <button onClick={handleLogout} className="btn-logout-header">
              🚪 Logout
            </button>
          </div>
        </div>

        <div className="content-area">
          {error && (
            <div className="alert alert-error">
              ⚠️ {error}
            </div>
          )}

          {activeSection === 'dashboard' && (
            <DashboardSection metrics={metrics} campaigns={campaigns} />
          )}

          {activeSection === 'campaigns' && (
            <CampaignsSection campaigns={campaigns} />
          )}

          {activeSection === 'creatives' && (
            <CreativesSection account={account} platform={platform} />
          )}

          {activeSection === 'funnel' && (
            <FunnelAnalyticsSection />
          )}

          {activeSection === 'attribution' && (
            <AttributionSection />
          )}

          {activeSection === 'recommendations' && (
            <RecommendationsSection campaigns={campaigns} metrics={metrics} userRole={user.role} />
          )}

          {activeSection === 'notes' && (
            <NotesSection account={account} />
          )}

          {activeSection === 'performance' && user.role === 'admin' && (
            <PerformanceSection account={account} />
          )}

          {activeSection === 'alerts' && (
            <AlertsSection account={account} />
          )}

          {activeSection === 'whatsapp-config' && (
            <WhatsAppAlertsSection account={account} metrics={metrics} campaigns={campaigns} />
          )}

          {activeSection === 'reports' && (
            <ReportsSection account={account} platform={platform} />
          )}
        </div>
      </div>

      <ChatButton chatOpen={chatOpen} setChatOpen={setChatOpen} />
      {chatOpen && <ChatWindow setChatOpen={setChatOpen} userRole={user.role} />}
    </div>
  );
}

function LoginScreen({ onLogin }) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Complete todos los campos');
      return;
    }
    onLogin(email, password);
    setError('');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo-avantex">AVANTEX</div>
          <div className="login-logo-scip">📊 SCIP</div>
          <h1>Sistema Centralizado de Inteligencia Publitaria</h1>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="login-error">{error}</div>}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
            />
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
            />
          </div>

          <button type="submit" className="btn-login">
            Ingresar
          </button>
        </form>

        <div className="login-demo">
          <p>Usuarios de prueba:</p>
          <ul>
            <li><strong>Admin:</strong> raulmendoza@grupoavantex.com</li>
            <li><strong>Marketing:</strong> jessicasantin@grupoavantex.com</li>
            <li><strong>Dirección:</strong> andreszambrano@grupoavantex.com</li>
            <li><strong>Contraseña:</strong> 123456</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ChatButton({ chatOpen, setChatOpen }) {
  return (
    <button
      className={`chat-button ${chatOpen ? 'hidden' : ''}`}
      onClick={() => setChatOpen(true)}
      title="Abrir Marketinsito IA"
    >
      🤖
    </button>
  );
}

function ChatWindow({ setChatOpen, userRole }) {
  const [messages, setMessages] = React.useState([
    {
      id: 1,
      type: 'bot',
      text: '¡Hola! Soy Marketinsito, tu asistente IA. ¿En qué puedo ayudarte hoy?',
      time: new Date()
    }
  ]);
  const [input, setInput] = React.useState('');

  const handleSend = () => {
    if (input.trim()) {
      setMessages([...messages, {
        id: messages.length + 1,
        type: 'user',
        text: input,
        time: new Date()
      }]);

      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          type: 'bot',
          text: `Analizando: "${input}". Aquí están mis recomendaciones...`,
          time: new Date()
        }]);
      }, 500);

      setInput('');
    }
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <h3>🤖 Marketinsito IA</h3>
        <button onClick={() => setChatOpen(false)} className="btn-close-chat">✕</button>
      </div>

      <div className="chat-messages">
        {messages.map(msg => (
          <div key={msg.id} className={`message message-${msg.type}`}>
            <p>{msg.text}</p>
          </div>
        ))}
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Escribe tu pregunta..."
        />
        <button onClick={handleSend}>📤</button>
      </div>
    </div>
  );
}

function DashboardSection({ metrics, campaigns }) {
  const recommendations = [
    {
      type: 'warning',
      title: 'Pausar campaña Roomspray',
      message: 'ROAS muy bajo (0.22x). Considera pausarla para optimizar presupuesto.',
      action: 'Pausar'
    },
    {
      type: 'success',
      title: 'Escalar creativo ganador',
      message: 'El video tiene 5.11% CTR. Aumenta presupuesto un 25-30%.',
      action: 'Aumentar presupuesto'
    }
  ];

  return (
    <div className="section-container">
      <h2>📊 Dashboard General</h2>
      
      {metrics && (
        <div className="kpi-grid">
          <KPICard icon="💰" title="Gasto Total" value={`$${metrics.spend}`} />
          <KPICard icon="✅" title="Conversiones" value={metrics.conversions} />
          <KPICard icon="📈" title="ROAS Promedio" value={`${metrics.roas}x`} />
          <KPICard icon="💵" title="CPA Promedio" value={`$${metrics.cpa}`} />
        </div>
      )}

      <div style={{ marginBottom: '24px' }}>
        <h3>💡 Recomendaciones Rápidas</h3>
        <div style={{ display: 'grid', gap: '12px' }}>
          {recommendations.map((rec, idx) => (
            <div key={idx} className={`recommendation-item recommendation-${rec.type}`}>
              <div>
                <strong>{rec.title}</strong>
                <p>{rec.message}</p>
              </div>
              <button className="btn-small">{rec.action}</button>
            </div>
          ))}
        </div>
      </div>

      <div className="info-bar">
        <span>📍 Campañas: <strong>{campaigns.length}</strong></span>
        <span>📅 Período: <strong>Últimos 30 días</strong></span>
        <span>🔄 Estado: <strong>Activo</strong></span>
      </div>

      {campaigns.length > 0 && (
        <div className="table-section">
          <h3>Top Campañas</h3>
          <table className="campaigns-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Estado</th>
                <th>Gasto</th>
                <th>Conversiones</th>
                <th>ROAS</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.slice(0, 5).map((campaign) => (
                <tr key={campaign.id}>
                  <td>{campaign.name}</td>
                  <td><span className="badge">{campaign.status}</span></td>
                  <td>${campaign.metrics?.spend?.toFixed(2) || '0.00'}</td>
                  <td>{campaign.metrics?.conversions || 0}</td>
                  <td><strong>{campaign.metrics?.roas?.toFixed(2) || '0.00'}x</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CampaignsSection({ campaigns }) {
  return (
    <div className="section-container">
      <h2>📋 Todas las Campañas</h2>
      
      <div className="filters-bar">
        <input type="text" placeholder="🔍 Buscar campaña..." className="search-input" />
        <select className="filter-select">
          <option>Todas</option>
          <option>Activas</option>
          <option>Pausadas</option>
        </select>
      </div>

      {campaigns.length > 0 ? (
        <div className="table-section">
          <table className="campaigns-table full-width">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Estado</th>
                <th>Gasto</th>
                <th>Clicks</th>
                <th>Conversiones</th>
                <th>ROAS</th>
                <th>CPA</th>
                <th>CTR</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => {
                const m = campaign.metrics || {};
                return (
                  <tr key={campaign.id}>
                    <td className="name-cell">{campaign.name}</td>
                    <td><span className="badge">{campaign.status}</span></td>
                    <td>${m.spend?.toFixed(2) || '0.00'}</td>
                    <td>{m.clicks || '—'}</td>
                    <td>{m.conversions || 0}</td>
                    <td><strong style={{ color: m.roas >= 2 ? '#00B050' : '#C5504D' }}>
                      {m.roas?.toFixed(2) || '0.00'}x
                    </strong></td>
                    <td>${m.cpa?.toFixed(2) || '0.00'}</td>
                    <td>{m.ctr?.toFixed(2) || '0.00'}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <p>📭 No hay campañas disponibles</p>
        </div>
      )}
    </div>
  );
}

function CreativesSection({ account, platform }) {
  const [creatives] = React.useState([
    {
      id: '1',
      name: 'Ticket Alto iOS - Banner Hero',
      type: 'Imagen',
      status: 'Active',
      impressions: 12450,
      clicks: 345,
      ctr: 2.77,
      conversions: 28,
      spend: 890.50,
      engagement: 8.5,
      copy: 'Los mejores aromas para tu hogar',
      preview: '🖼️ [Imagen: Botellas de aroma premium con fondo elegante]'
    },
    {
      id: '2',
      name: 'Roomspray Verano - Video Showcase',
      type: 'Video',
      status: 'Active',
      impressions: 8920,
      clicks: 456,
      ctr: 5.11,
      conversions: 52,
      spend: 1240.75,
      engagement: 12.3,
      copy: 'Refresca cualquier ambiente en segundos',
      preview: '🎥 [Video: Persona rociando roomspray en sala]'
    },
    {
      id: '3',
      name: 'B2B Aromáticos - Testimonial',
      type: 'Imagen',
      status: 'Paused',
      impressions: 5320,
      clicks: 120,
      ctr: 2.25,
      conversions: 8,
      spend: 420.25,
      engagement: 4.2,
      copy: 'Confiado por empresas líderes',
      preview: '🖼️ [Imagen: Oficinas modernas con aroma ambiente]'
    }
  ]);

  const analysis = [
    { id: '1', recommendation: 'Mantener activo - Alto engagement (8.5%)', type: 'success' },
    { id: '2', recommendation: 'Escalar presupuesto - Video tiene mejor CTR (5.11%)', type: 'success' },
    { id: '3', recommendation: 'Revisar copy - Engagement muy bajo (4.2%)', type: 'warning' }
  ];

  return (
    <div className="section-container">
      <h2>🎨 Creativos & Copias</h2>
      
      <div className="creatives-grid">
        {creatives.map(creative => (
          <div key={creative.id} className="creative-card-detailed">
            <div className="creative-preview">
              <div className="preview-box">
                {creative.preview}
              </div>
            </div>

            <div className="creative-header">
              <h3>{creative.name}</h3>
              <span className="badge">{creative.status}</span>
            </div>

            <div className="creative-copy">
              <p><strong>Copy:</strong> "{creative.copy}"</p>
            </div>

            <div className="creative-stats-grid">
              <div className="stat-mini">
                <p className="stat-label">Engagement</p>
                <p className="stat-value" style={{ color: creative.engagement > 7 ? '#00B050' : '#FFC000' }}>
                  {creative.engagement.toFixed(1)}%
                </p>
              </div>
              <div className="stat-mini">
                <p className="stat-label">Clicks</p>
                <p className="stat-value">{creative.clicks}</p>
              </div>
              <div className="stat-mini">
                <p className="stat-label">Conversiones</p>
                <p className="stat-value">{creative.conversions}</p>
              </div>
              <div className="stat-mini">
                <p className="stat-label">Gasto</p>
                <p className="stat-value">${creative.spend.toFixed(0)}</p>
              </div>
            </div>

            <div className="creative-analysis">
              {analysis.find(a => a.id === creative.id) && (
                <div className={`analysis-box analysis-${analysis.find(a => a.id === creative.id).type}`}>
                  💡 {analysis.find(a => a.id === creative.id).recommendation}
                </div>
              )}
            </div>

            <button className="btn-small">Editar</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function FunnelAnalyticsSection() {
  const [funnelData] = React.useState({
    steps: [
      { step: 'Vista de Producto', users: 10000, percentage: 100, color: '#0821A8' },
      { step: 'Clic Cotizar', users: 6500, percentage: 65, color: '#1a3a7a' },
      { step: 'Formulario Contacto', users: 2100, percentage: 21, color: '#4a6fa5' },
      { step: 'Confirmación/Pago', users: 945, percentage: 9.45, color: '#7a9fcf' }
    ]
  });

  const abandonmentByStep = [
    { step: 'Vista → Clic', abandonment: 35, insight: 'Baja intención o copy poco claro' },
    { step: 'Clic → Formulario', abandonment: 68, insight: 'ALTO - Revisar UX del formulario' },
    { step: 'Formulario → Pago', abandonment: 55, insight: 'Analizar fricción en checkout' }
  ];

  const recommendations = [
    {
      priority: 'critical',
      title: '🔴 URGENTE: Optimizar formulario de contacto',
      description: '68% abandona en el formulario. Problema: campos demasiados, validación confusa.',
      action: 'Simplificar a 3 campos máximo, feedback visual en tiempo real',
      impact: 'Potencial +200% conversiones'
    },
    {
      priority: 'high',
      title: '📈 Mejorar copywriting CTA',
      description: '35% no hace clic en "Cotizar". El copy del botón no genera suficiente urgencia.',
      action: 'A/B Test: "Cotizar" vs "Obtener presupuesto gratis" vs "Comenzar ahora"',
      impact: '+20-30% CTR esperado'
    },
    {
      priority: 'high',
      title: '⏱️ Reducir tiempo de carga',
      description: 'Landing tarda 4.2s en cargar. Usuarios abandonan antes de ver contenido.',
      action: 'Optimizar imágenes, minificar CSS/JS, usar CDN',
      impact: '+15% conversiones por cada 1s de mejora'
    },
    {
      priority: 'medium',
      title: '🛡️ Agregar garantía de confianza',
      description: 'Falta información de seguridad de datos. Usuarios no completan formulario por privacidad.',
      action: 'Agregar badge de SSL, política de privacidad clara, testimonios',
      impact: '+10-12% completación de formulario'
    }
  ];

  return (
    <div className="section-container">
      <h2>🔀 Checkout & Funnel Analytics</h2>

      <div style={{ marginBottom: '40px' }}>
        <h3>Embudo de Conversión</h3>
        <div className="funnel-container">
          {funnelData.steps.map((step, idx) => (
            <div key={idx} className="funnel-step" style={{
              width: `${step.percentage * 1.8}px`,
              backgroundColor: step.color,
              color: 'white'
            }}>
              <div className="funnel-step-label">
                <strong>{step.step}</strong>
                <p>{step.users.toLocaleString()} usuarios</p>
                <p style={{ fontSize: '14px', fontWeight: '700' }}>{step.percentage.toFixed(2)}%</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '40px' }}>
        <h3>📊 Tasa de Abandono por Paso</h3>
        <table className="campaigns-table full-width">
          <thead>
            <tr>
              <th>Transición</th>
              <th>% Abandono</th>
              <th>Insight / Problema</th>
            </tr>
          </thead>
          <tbody>
            {abandonmentByStep.map((item, idx) => (
              <tr key={idx}>
                <td><strong>{item.step}</strong></td>
                <td>
                  <span style={{
                    color: item.abandonment > 60 ? '#C5504D' : item.abandonment > 40 ? '#FFC000' : '#00B050',
                    fontWeight: '700',
                    fontSize: '16px'
                  }}>
                    {item.abandonment}%
                  </span>
                </td>
                <td>{item.insight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h3>💡 Recomendaciones de Optimización</h3>
        <div className="recommendations-list">
          {recommendations.map((rec, idx) => (
            <div key={idx} className={`recommendation-card recommendation-${rec.priority}`}>
              <div className="rec-header">
                <h3>{rec.title}</h3>
                <span className={`priority-badge priority-${rec.priority}`}>
                  {rec.priority === 'critical' && '🔴 CRÍTICA'}
                  {rec.priority === 'high' && '🟠 ALTA'}
                  {rec.priority === 'medium' && '🟡 MEDIA'}
                </span>
              </div>
              <p className="rec-description">{rec.description}</p>
              <div style={{ marginBottom: '12px' }}>
                <strong>Acción:</strong> {rec.action}
              </div>
              <div className="rec-impact">
                <strong>Impacto esperado:</strong> {rec.impact}
              </div>
              <button className="btn-execute">Implementar cambio</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AttributionSection() {
  const [landingPages] = React.useState([
    {
      url: '/aromas-premium',
      sessions: 2450,
      conversions: 234,
      conversionRate: 9.55,
      avgTime: '2:34',
      scrollDepth: 72,
      bounceRate: 28
    },
    {
      url: '/roomspray-verano',
      sessions: 1820,
      conversions: 87,
      conversionRate: 4.78,
      avgTime: '1:45',
      scrollDepth: 45,
      bounceRate: 52
    },
    {
      url: '/b2b-aromaticos',
      sessions: 890,
      conversions: 112,
      conversionRate: 12.58,
      avgTime: '3:12',
      scrollDepth: 85,
      bounceRate: 18
    },
    {
      url: '/weldu-servicios',
      sessions: 1560,
      conversions: 78,
      conversionRate: 5.0,
      avgTime: '1:28',
      scrollDepth: 38,
      bounceRate: 62
    }
  ]);

  const disconnectionAnalysis = [
    {
      campaign: 'Meta B2C - Ticket Alto',
      adCTR: 5.2,
      landingCR: 2.1,
      gap: 'ALTO',
      problem: 'Anuncio promete "aroma premium" pero landing muestra productos genéricos',
      fix: 'Alinear imágenes y copy entre anuncio y landing'
    },
    {
      campaign: 'Google Ads - Roomspray',
      adCTR: 3.8,
      landingCR: 4.78,
      gap: 'BAJO',
      problem: 'Anuncio atrae, landing convierte bien. Sistema funciona!',
      fix: 'Aumentar presupuesto, este es un ganador'
    },
    {
      campaign: 'Meta B2B - Aromáticos',
      adCTR: 2.1,
      landingCR: 12.58,
      gap: 'CRÍTICO',
      problem: 'CTR muy bajo pero landing tiene excelente conversión. Problema en el anuncio.',
      fix: 'Mejorar creative: menos texto, mejor imagen, CTA más clara'
    }
  ];

  return (
    <div className="section-container">
      <h2>📍 Atribución y Comportamiento Post-Clic</h2>

      <div style={{ marginBottom: '40px' }}>
        <h3>Conversion Rate por Landing Page</h3>
        <div className="table-section">
          <table className="campaigns-table full-width">
            <thead>
              <tr>
                <th>URL</th>
                <th>Sesiones</th>
                <th>Conversiones</th>
                <th>CR %</th>
                <th>Tiempo Prom.</th>
                <th>Scroll Depth</th>
                <th>Bounce Rate</th>
                <th>Verdict</th>
              </tr>
            </thead>
            <tbody>
              {landingPages.map((page, idx) => (
                <tr key={idx}>
                  <td><strong>{page.url}</strong></td>
                  <td>{page.sessions.toLocaleString()}</td>
                  <td>{page.conversions}</td>
                  <td>
                    <span style={{
                      fontWeight: '700',
                      color: page.conversionRate > 10 ? '#00B050' : page.conversionRate > 5 ? '#FFC000' : '#C5504D'
                    }}>
                      {page.conversionRate.toFixed(2)}%
                    </span>
                  </td>
                  <td>{page.avgTime}</td>
                  <td>
                    <span style={{ color: page.scrollDepth > 70 ? '#00B050' : '#FFC000' }}>
                      {page.scrollDepth}%
                    </span>
                  </td>
                  <td>
                    <span style={{ color: page.bounceRate > 50 ? '#C5504D' : '#00B050' }}>
                      {page.bounceRate}%
                    </span>
                  </td>
                  <td>
                    {page.conversionRate > 10 && '✅ EXCELENTE'}
                    {page.conversionRate > 5 && page.conversionRate <= 10 && '⚠️ BUENA'}
                    {page.conversionRate <= 5 && '❌ REVISAR'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ marginBottom: '40px', padding: '20px', background: '#f0f7ff', borderRadius: '10px', borderLeft: '4px solid #0821A8' }}>
        <h3>📊 Insights de Engagement Post-Clic</h3>
        <p><strong>Landing con mayor engagement:</strong> /b2b-aromaticos (3:12 min, 85% scroll depth) ✅</p>
        <p><strong>Landing con mayor bounce:</strong> /weldu-servicios (62% bounce rate, solo 1:28 promedio) ❌</p>
        <p><strong>Recomendación:</strong> Analizar qué hace bien B2B e implementar en Weldu</p>
      </div>

      <div>
        <h3>🔍 Análisis de Desconexión: CTR del Anuncio vs CR de Landing</h3>
        <div className="table-section">
          <table className="campaigns-table full-width">
            <thead>
              <tr>
                <th>Campaña</th>
                <th>CTR Anuncio</th>
                <th>CR Landing</th>
                <th>Gap</th>
                <th>Problema Identificado</th>
                <th>Solución</th>
              </tr>
            </thead>
            <tbody>
              {disconnectionAnalysis.map((item, idx) => (
                <tr key={idx}>
                  <td><strong>{item.campaign}</strong></td>
                  <td>{item.adCTR}%</td>
                  <td>{item.landingCR}%</td>
                  <td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontWeight: '700',
                      color: 'white',
                      background: item.gap === 'CRÍTICO' ? '#C5504D' : item.gap === 'ALTO' ? '#FFC000' : '#00B050',
                    }}>
                      {item.gap}
                    </span>
                  </td>
                  <td>{item.problem}</td>
                  <td>{item.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function RecommendationsSection({ campaigns, metrics, userRole }) {
  const recommendations = [
    {
      priority: 'critical',
      title: '🔴 Pausar Roomspray',
      description: 'La campaña tiene ROAS 0.22x (meta: 2.0x). Recomendamos pausarla inmediatamente.',
      impact: 'Ahorro: ~$27,741/mes',
      action: 'Pausar campaña',
      canExecute: userRole === 'admin'
    },
    {
      priority: 'high',
      title: '📈 Escalar Video Ganador',
      description: 'El creativo de video tiene CTR 5.11% vs 2.5% promedio. Aumenta presupuesto 30%.',
      impact: 'ROI esperado: +45%',
      action: 'Aumentar presupuesto',
      canExecute: userRole === 'admin'
    },
    {
      priority: 'medium',
      title: '🎨 Refrescar creativos B2B',
      description: 'Engagement muy bajo (4.2%). Prueba nuevos formatos o copywriting.',
      impact: 'Mejora esperada: +25% engagement',
      action: 'Crear nuevos creativos',
      canExecute: true
    },
    {
      priority: 'medium',
      title: '💰 Optimizar asignación de presupuesto',
      description: 'Meta tiene mejor ROAS que Google. Reasigna 20% de Google a Meta.',
      impact: 'Mejora esperada: +15% ROAS global',
      action: 'Rebalancear presupuesto',
      canExecute: userRole === 'admin'
    }
  ];

  return (
    <div className="section-container">
      <h2>💡 Recomendaciones & Análisis</h2>
      
      {metrics && (
        <div style={{ marginBottom: '24px', padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
          <h3>Estado General de Campañas</h3>
          <p><strong>ROAS Promedio:</strong> {metrics.roas}x (Meta: 3.0x) 
            <span style={{ color: metrics.roas >= 3 ? '#00B050' : '#FFC000', marginLeft: '8px', fontWeight: '700' }}>
              {metrics.roas >= 3 ? '✅ Cumpliendo' : '⚠️ Bajo meta'}
            </span>
          </p>
          <p><strong>CPA Promedio:</strong> ${metrics.cpa} (Meta: $250) 
            <span style={{ color: metrics.cpa <= 250 ? '#00B050' : '#FFC000', marginLeft: '8px', fontWeight: '700' }}>
              {metrics.cpa <= 250 ? '✅ Cumpliendo' : '⚠️ Sobre meta'}
            </span>
          </p>
        </div>
      )}

      <div className="recommendations-list">
        {recommendations.map((rec, idx) => (
          <div key={idx} className={`recommendation-card recommendation-${rec.priority}`}>
            <div className="rec-header">
              <h3>{rec.title}</h3>
              <span className={`priority-badge priority-${rec.priority}`}>
                {rec.priority === 'critical' && '🔴 Crítica'}
                {rec.priority === 'high' && '🟠 Alta'}
                {rec.priority === 'medium' && '🟡 Media'}
              </span>
            </div>
            <p className="rec-description">{rec.description}</p>
            <div className="rec-impact">
              <strong>Impacto esperado:</strong> {rec.impact}
            </div>
            {rec.canExecute && (
              <button className="btn-execute">{rec.action}</button>
            )}
            {!rec.canExecute && (
              <p style={{ color: '#999', fontSize: '12px', marginTop: '8px' }}>
                ℹ️ Solo administradores pueden ejecutar esta acción
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function NotesSection({ account }) {
  const [notes, setNotes] = React.useState([
    {
      id: '1',
      title: 'Reducir presupuesto en Roomspray',
      content: 'ROAS muy bajo (0.22x). Pausar inmediatamente.',
      date: '2024-04-14',
      priority: 'High'
    }
  ]);
  const [newNote, setNewNote] = React.useState('');

  const addNote = () => {
    if (newNote.trim()) {
      setNotes([...notes, {
        id: Date.now().toString(),
        title: 'Nueva nota',
        content: newNote,
        date: new Date().toISOString().split('T')[0],
        priority: 'Low'
      }]);
      setNewNote('');
    }
  };

  return (
    <div className="section-container">
      <h2>📝 Notas & Observaciones</h2>
      
      <div className="notes-input">
        <textarea
          placeholder="Escribe una nota..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          rows="3"
        />
        <button onClick={addNote} className="btn-primary">Agregar Nota</button>
      </div>

      <div className="notes-list">
        {notes.map(note => (
          <div key={note.id} className="note-card">
            <div className="note-header">
              <h3>{note.title}</h3>
              <span className={`priority ${note.priority.toLowerCase()}`}>{note.priority}</span>
            </div>
            <p className="note-content">{note.content}</p>
            <p className="note-date">📅 {note.date}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PerformanceSection({ account }) {
  const [vendors] = React.useState([
    { id: 1, name: 'Ana Corona', campaigns: 5, spend: 5420.50, conversions: 124, cpa: 43.71 },
    { id: 2, name: 'Juan Carlos', campaigns: 3, spend: 3200.75, conversions: 92, cpa: 34.79 },
    { id: 3, name: 'Azael', campaigns: 4, spend: 4150.25, conversions: 145, cpa: 28.62 },
    { id: 4, name: 'Violeta', campaigns: 6, spend: 6890.00, conversions: 178, cpa: 38.71 }
  ]);

  return (
    <div className="section-container">
      <h2>👤 Performance por Vendedor</h2>
      
      <div className="table-section">
        <table className="campaigns-table full-width">
          <thead>
            <tr>
              <th>Vendedor</th>
              <th>Campañas</th>
              <th>Gasto Total</th>
              <th>Conversiones</th>
              <th>CPA</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map(vendor => (
              <tr key={vendor.id}>
                <td><strong>{vendor.name}</strong></td>
                <td>{vendor.campaigns}</td>
                <td>${vendor.spend.toFixed(2)}</td>
                <td>{vendor.conversions}</td>
                <td><span style={{ color: vendor.cpa < 35 ? '#00B050' : '#FFC000' }}>
                  ${vendor.cpa.toFixed(2)}
                </span></td>
                <td>
                  <button className="btn-small">Ver detalle</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AlertsSection({ account }) {
  const [alerts] = React.useState([
    {
      id: '1',
      type: 'critical',
      title: 'ROAS muy bajo en Roomspray',
      message: 'Campaña con ROAS 0.22x. Considera pausarla.',
      time: 'hace 2h'
    },
    {
      id: '2',
      type: 'warning',
      title: 'Presupuesto agotándose',
      message: 'B2B usó 95% del presupuesto mensual.',
      time: 'hace 4h'
    },
    {
      id: '3',
      type: 'info',
      title: 'Nuevo creativo activo',
      message: 'Video tiene excelente CTR (5.11%).',
      time: 'hace 1d'
    }
  ]);

  return (
    <div className="section-container">
      <h2>⚠️ Alertas & Notificaciones</h2>
      
      <div className="alerts-list">
        {alerts.map(alert => (
          <div key={alert.id} className={`alert-item alert-${alert.type}`}>
            <div className="alert-icon">
              {alert.type === 'critical' && '🔴'}
              {alert.type === 'warning' && '🟡'}
              {alert.type === 'info' && '🔵'}
            </div>
            <div className="alert-content">
              <h4>{alert.title}</h4>
              <p>{alert.message}</p>
              <span className="alert-time">{alert.time}</span>
            </div>
            <button className="btn-close">✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function WhatsAppAlertsSection({ account, metrics, campaigns }) {
  const [alertMessage, setAlertMessage] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  const handleSendAlert = async (type) => {
    setLoading(true);
    setSent(false);

    let message = '';

    switch (type) {
      case 'budget-warning':
        message = `⚠️ ALERTA DE PRESUPUESTO\n\nCuenta: ${account}\nGasto actual: $1,250\nPresupuesto: $2,000\n\nDisponible: $750 (37.5%)\n\n⏰ ${new Date().toLocaleString('es-MX')}`;
        break;
      case 'high-cpa':
        message = `🔴 CPA ELEVADO\n\nCuenta: ${account}\nCPA actual: $${metrics?.cpa || '0'}\nMeta: $250\n\nAcciones recomendadas:\n• Pausar campañas bajo rendimiento\n• Revisar landing page\n• Probar nuevos creativos\n\n⏰ ${new Date().toLocaleString('es-MX')}`;
        break;
      case 'no-conversions':
        message = `⚠️ CAMPAÑAS SIN CONVERSIONES\n\nCampañas activas sin conversiones en 24h:\n• Campaign A: $450 gastado\n• Campaign B: $320 gastado\n\nAcción: Revisar o pausar\n\n⏰ ${new Date().toLocaleString('es-MX')}`;
        break;
      case 'daily-report':
        message = `📊 REPORTE DIARIO - SCIP\n\n💰 Gasto: $${metrics?.spend || '0'}\n✅ Conversiones: ${metrics?.conversions || '0'}\n📈 ROAS: ${metrics?.roas || '0'}x\n💵 CPA: $${metrics?.cpa || '0'}\n\nCampañas: ${campaigns?.length || '0'}\n\n⏰ ${new Date().toLocaleString('es-MX')}`;
        break;
      case 'custom':
        message = alertMessage;
        break;
      default:
        return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/alerts/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });

      const data = await response.json();
      
      if (data.success) {
        setSent(true);
        setAlertMessage('');
        setTimeout(() => setSent(false), 3000);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section-container">
      <h2>📱 WhatsApp Alertas - Configuración</h2>

      <div style={{ marginBottom: '30px', padding: '20px', background: '#e8f5e9', borderRadius: '10px', borderLeft: '4px solid #00B050' }}>
        <h3>✅ Estado de la Conexión</h3>
        <p><strong>📱 Número configurado:</strong> +52 1 8994174843</p>
        <p><strong>🟢 Estado:</strong> Conectado</p>
        <p><strong>⏰ Horario de reportes:</strong> 7:00 PM - 12:00 AM</p>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h3>🚨 Enviar Alertas Predefinidas</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          <button 
            onClick={() => handleSendAlert('budget-warning')}
            disabled={loading}
            style={{
              padding: '16px',
              background: '#fff3cd',
              border: '1px solid #ffc107',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1
            }}
          >
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>⚠️</div>
            <div style={{ fontWeight: '600', marginBottom: '4px' }}>Alerta Presupuesto</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Notificar cuando presupuesto llega a 80%</div>
          </button>

          <button 
            onClick={() => handleSendAlert('high-cpa')}
            disabled={loading}
            style={{
              padding: '16px',
              background: '#ffebee',
              border: '1px solid #f44336',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1
            }}
          >
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔴</div>
            <div style={{ fontWeight: '600', marginBottom: '4px' }}>CPA Alto</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Alerta cuando CPA > $250</div>
          </button>

          <button 
            onClick={() => handleSendAlert('no-conversions')}
            disabled={loading}
            style={{
              padding: '16px',
              background: '#f3e5f5',
              border: '1px solid #9c27b0',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1
            }}
          >
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>❌</div>
            <div style={{ fontWeight: '600', marginBottom: '4px' }}>Sin Conversiones</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Alerta si no hay conversiones en 24h</div>
          </button>

          <button 
            onClick={() => handleSendAlert('daily-report')}
            disabled={loading}
            style={{
              padding: '16px',
              background: '#e3f2fd',
              border: '1px solid #2196f3',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1
            }}
          >
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>📊</div>
            <div style={{ fontWeight: '600', marginBottom: '4px' }}>Reporte Diario</div>
            <div style={{ fontSize: '12px', color: '#666' }}>Enviar reporte de métricas del día</div>
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h3>✍️ Enviar Alerta Personalizada</h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <textarea
            value={alertMessage}
            onChange={(e) => setAlertMessage(e.target.value)}
            placeholder="Escribe tu mensaje personalizado aquí..."
            rows="4"
            style={{
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '13px',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
          />
          
          <button 
            onClick={() => handleSendAlert('custom')}
            disabled={loading || !alertMessage.trim()}
            style={{
              padding: '12px',
              background: '#0821A8',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: loading || !alertMessage.trim() ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              opacity: loading || !alertMessage.trim() ? 0.6 : 1
            }}
          >
            {loading ? '📤 Enviando...' : '📤 Enviar Personalizado'}
          </button>
        </div>
      </div>

      {sent && (
        <div style={{
          padding: '16px',
          background: '#d4edda',
          border: '1px solid #c3e6cb',
          color: '#155724',
          borderRadius: '8px',
          marginTop: '16px'
        }}>
          ✅ Alerta enviada correctamente a WhatsApp
        </div>
      )}

      <div style={{
        marginTop: '30px',
        padding: '16px',
        background: '#f8f9fa',
        borderRadius: '8px',
        borderLeft: '4px solid #0821A8'
      }}>
        <h3>📋 Resumen de Alertas Configuradas</h3>
        <ul style={{ margin: '12px 0', paddingLeft: '20px' }}>
          <li>✅ Presupuesto diario agotado (100%)</li>
          <li>✅ Presupuesto cerca del límite (80%)</li>
          <li>✅ CPA demasiado alto (> $250)</li>
          <li>✅ Campañas sin conversiones (24h+)</li>
          <li>✅ Reporte diario automático (7 PM - 12 AM)</li>
        </ul>
      </div>
    </div>
  );
}

function ReportsSection({ account, platform }) {
  return (
    <div className="section-container">
      <h2>📈 Reportes</h2>
      
      <div className="reports-grid">
        <ReportCard
          title="Reporte Mensual"
          description="Resumen de métricas del mes actual"
          icon="📊"
          action="Descargar"
        />
        <ReportCard
          title="Análisis de Creativos"
          description="Performance detallado de cada creativo"
          icon="🎨"
          action="Ver"
        />
        <ReportCard
          title="Comparativa M/M"
          description="Mes anterior vs mes actual"
          icon="📉"
          action="Comparar"
        />
        <ReportCard
          title="Reporte de Vendedor"
          description="Performance individual por vendedor"
          icon="👤"
          action="Generar"
        />
      </div>
    </div>
  );
}

function ReportCard({ title, description, icon, action }) {
  return (
    <div className="report-card">
      <div className="report-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      <button className="btn-secondary">{action}</button>
    </div>
  );
}

function KPICard({ icon, title, value, subtitle }) {
  return (
    <div className="kpi-card">
      <div className="kpi-icon">{icon}</div>
      <div className="kpi-content">
        <p className="kpi-title">{title}</p>
        <p className="kpi-value">{value}</p>
        {subtitle && <p className="kpi-subtitle">{subtitle}</p>}
      </div>
    </div>
  );
}