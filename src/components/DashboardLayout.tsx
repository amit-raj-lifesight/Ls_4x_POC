import { useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/authStore'
import { navSections } from '@/config/navigation'

interface Props {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: Props) {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuthStore()
  const routerState = useRouterState()
  const currentPath = routerState.location.pathname

  const isNavActive = (to: string) =>
    currentPath === to || (to === '/models' && currentPath.startsWith('/model'))

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#030609', color: '#e2e8f0', overflow: 'hidden' }}>
      <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 2px; }

        .sidebar {
          width: ${collapsed ? '56px' : '196px'};
          min-width: ${collapsed ? '56px' : '196px'};
          background: #060c14;
          border-right: 1px solid rgba(255,255,255,0.05);
          display: flex;
          flex-direction: column;
          transition: width 0.2s ease, min-width 0.2s ease;
          overflow: hidden;
        }

        .sidebar-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px ${collapsed ? '10px' : '14px'};
          border-bottom: 1px solid rgba(255,255,255,0.04);
          height: 50px;
        }

        .workspace-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          overflow: hidden;
          flex: 1;
          min-width: 0;
        }

        .ws-icon {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          background: #00bcbc;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--text-sm);
          font-weight: 700;
          color: #030609;
          flex-shrink: 0;
          font-family: var(--font-display);
        }

        .ws-name {
          font-size: var(--text-base);
          font-weight: 500;
          color: #e2e8f0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          opacity: ${collapsed ? 0 : 1};
          transition: opacity 0.15s ease;
        }

        .collapse-btn {
          width: 20px;
          height: 20px;
          background: none;
          border: none;
          color: #475569;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          font-size: var(--text-base);
          transition: all 0.15s;
          flex-shrink: 0;
        }
        .collapse-btn:hover { background: rgba(255,255,255,0.05); color: #94a3b8; }

        .nav-scroll {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 10px 0;
        }

        .nav-section {
          margin-bottom: 4px;
        }

        .nav-section-label {
          font-size: var(--text-xs);
          letter-spacing: 0.08em;
          color: #64748b;
          padding: 8px 14px 4px;
          white-space: nowrap;
          overflow: hidden;
          opacity: ${collapsed ? 0 : 1};
          height: ${collapsed ? '0' : 'auto'};
          transition: opacity 0.15s ease;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 7px ${collapsed ? '14px' : '14px'};
          text-decoration: none;
          border-radius: 0;
          font-size: var(--text-base);
          color: #64748b;
          white-space: nowrap;
          transition: all 0.15s;
          cursor: pointer;
          border: none;
          background: none;
          width: 100%;
        }

        .nav-link:hover { background: rgba(255,255,255,0.03); color: #94a3b8; }
        .nav-link.active { background: rgba(0, 188, 188, 0.08); color: #00bcbc; border-left: 2px solid #00bcbc; }

        .nav-icon {
          font-size: var(--text-lg);
          width: 16px;
          text-align: center;
          flex-shrink: 0;
          line-height: 1;
        }

        .nav-label {
          opacity: ${collapsed ? 0 : 1};
          transition: opacity 0.15s ease;
        }

        .sidebar-bottom {
          padding: 12px ${collapsed ? '10px' : '12px'};
          border-top: 1px solid rgba(255,255,255,0.04);
        }

        .user-row {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          border-radius: 8px;
          padding: 6px 4px;
          transition: background 0.15s;
          overflow: hidden;
        }
        .user-row:hover { background: rgba(255,255,255,0.04); }

        .user-avatar {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: linear-gradient(135deg, #1e3a5f, #0f2744);
          border: 1px solid rgba(255,255,255,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--text-sm);
          font-weight: 600;
          color: #94a3b8;
          flex-shrink: 0;
          font-family: var(--font-display);
        }

        .user-info {
          flex: 1;
          min-width: 0;
          opacity: ${collapsed ? 0 : 1};
          transition: opacity 0.15s ease;
        }

        .user-name {
          font-size: var(--text-sm);
          color: #94a3b8;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-role {
          font-size: var(--text-xs);
          color: #64748b;
        }

        .logout-btn {
          background: none;
          border: none;
          color: #64748b;
          cursor: pointer;
          font-size: var(--text-lg);
          padding: 2px;
          border-radius: 4px;
          transition: all 0.15s;
          flex-shrink: 0;
          opacity: ${collapsed ? 0 : 1};
        }
        .logout-btn:hover { color: #ef4444; }

        /* TOPBAR */
        .topbar {
          height: 50px;
          border-bottom: 1px solid rgba(255,255,255,0.04);
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding: 0 20px;
          gap: 8px;
        }

        .topbar-btn {
          width: 30px;
          height: 30px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 8px;
          color: #475569;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--text-lg);
          transition: all 0.15s;
        }
        .topbar-btn:hover { background: rgba(255,255,255,0.06); color: #94a3b8; }

        .ask-btn {
          padding: 0 14px;
          width: auto;
          gap: 6px;
          font-size: var(--text-sm);
          color: #94a3b8;
          letter-spacing: 0.02em;
        }
        .ask-btn:hover { color: #00bcbc; border-color: rgba(0,188,188,0.3); }

        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .page-body {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
        }

        /* Artifacts sidebar */
        .artifacts-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          font-size: var(--text-sm);
          color: #64748b;
          background: none;
          border: none;
          cursor: pointer;
          transition: color 0.15s;
          border-radius: 0;
          width: 100%;
          text-align: left;
          margin-top: 8px;
          letter-spacing: 0.02em;
          white-space: nowrap;
          overflow: hidden;
        }
        .artifacts-btn:hover { color: #94a3b8; }

        .create-new-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          font-size: var(--text-sm);
          color: #64748b;
          background: none;
          border: none;
          cursor: pointer;
          transition: color 0.15s;
          width: 100%;
          text-align: left;
          letter-spacing: 0.02em;
          white-space: nowrap;
          overflow: hidden;
        }
        .create-new-btn:hover { color: #00bcbc; }
      `}</style>

      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-top">
          <div className="workspace-badge">
            <div className="ws-icon">L</div>
            <span className="ws-name">Lifesight</span>
          </div>
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? '›' : '‹'}
          </button>
        </div>

        <div className="nav-scroll">
          {Object.entries(navSections).map(([section, items]) => (
            <div key={section} className="nav-section">
              <div className="nav-section-label">{section}</div>
              {items.map(item => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`nav-link ${isNavActive(item.to) ? 'active' : ''}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </Link>
              ))}
            </div>
          ))}

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)', marginTop: '8px', paddingTop: '4px' }}>
            <button className="artifacts-btn">
              <span>◈</span>
              <span className="nav-label">Artifacts ∨</span>
            </button>
            <button className="create-new-btn">
              <span>+</span>
              <span className="nav-label">Create New</span>
            </button>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="user-row">
            <div className="user-avatar">
              {user?.name?.slice(0, 2).toUpperCase() || 'NE'}
            </div>
            <div className="user-info">
              <div className="user-name">{user?.name || 'User'}</div>
              <div className="user-role">{user?.role}</div>
            </div>
            <button className="logout-btn" onClick={logout} title="Sign out">⏻</button>
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="main-content">
        <div className="topbar">
          <button className="topbar-btn">☽</button>
          <button className="topbar-btn ask-btn">
            <span>✦</span>
            <span>Ask</span>
          </button>
          <button className="topbar-btn">🔔</button>
        </div>
        <div className="page-body">
          {children}
        </div>
      </div>
    </div>
  )
}
