import { useMemo, useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import {
  Building2,
  CalendarDays,
  ChevronDown,
  CircleUserRound,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react'

const clients = [
  { id: 1, name: 'Mariana Silva', interest: 'Apartamento', status: 'Ativo', phone: '(11) 99123-4567', initials: 'MS' },
  { id: 2, name: 'Carlos Andrade', interest: 'Casa', status: 'Em atendimento', phone: '(11) 98840-1293', initials: 'CA' },
  { id: 3, name: 'Fernanda Costa', interest: 'Cobertura', status: 'Novo', phone: '(11) 99742-0018', initials: 'FC' },
]

const visits = [
  { day: 'Hoje', time: '10:30', title: 'Visita - Marina 88', client: 'Mariana Silva' },
  { day: 'Hoje', time: '15:00', title: 'Apresentação - Vila Madalena', client: 'Carlos Andrade' },
  { day: 'Amanhã', time: '09:30', title: 'Visita - Jardins', client: 'Fernanda Costa' },
]

function Logo() {
  return (
    <div className="logo">
      <div className="logo-mark"><Building2 size={20} /></div>
      <div><strong>Aux</strong>Corretor</div>
    </div>
  )
}

function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <button className="sidebar-backdrop" aria-label="Fechar menu" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="sidebar-head">
          <Logo />
          <button className="icon-button sidebar-close" onClick={onClose}><X size={20} /></button>
        </div>
        <nav>
          <NavLink to="/" end><LayoutDashboard size={19} /> Visão geral</NavLink>
          <NavLink to="/clientes"><Users size={19} /> Clientes</NavLink>
          <NavLink to="/imoveis"><Building2 size={19} /> Imóveis</NavLink>
          <NavLink to="/visitas"><CalendarDays size={19} /> Visitas</NavLink>
          <NavLink to="/atendimentos"><MessageSquareText size={19} /> Atendimentos</NavLink>
        </nav>
        <div className="sidebar-user">
          <div className="avatar">RC</div>
          <div><strong>Rafael Costa</strong><span>Corretor</span></div>
          <ChevronDown size={16} />
        </div>
      </aside>
    </>
  )
}

function Header({ onMenu }) {
  return (
    <header className="header">
      <button className="icon-button menu-button" onClick={onMenu}><Menu size={22} /></button>
      <div className="header-search">
        <Search size={18} />
        <input placeholder="Buscar clientes, imóveis ou visitas..." />
        <kbd>⌘ K</kbd>
      </div>
      <button className="icon-button notification" aria-label="Notificações">
        <CircleUserRound size={21} />
      </button>
    </header>
  )
}

function StatCard({ label, value, detail, tone }) {
  return (
    <article className={`stat-card ${tone || ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  )
}

function Dashboard() {
  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">SEGUNDA-FEIRA, 14 DE DEZEMBRO</p>
          <h1>Bom dia, Rafael</h1>
        </div>
        <button className="primary-button"><Plus size={18} /> Novo atendimento</button>
      </div>

      <section className="stats-grid">
        <StatCard label="Clientes ativos" value="48" detail="+6 este mês" tone="green" />
        <StatCard label="Atendimentos" value="12" detail="4 aguardando retorno" tone="cream" />
        <StatCard label="Visitas esta semana" value="8" detail="3 confirmadas" tone="blue" />
        <StatCard label="Imóveis disponíveis" value="31" detail="7 novos anúncios" tone="sand" />
      </section>

      <section className="dashboard-grid">
        <article className="panel agenda-panel">
          <div className="panel-head">
            <div><p className="eyebrow">AGENDA</p><h2>Próximas visitas</h2></div>
            <NavLink to="/visitas">Ver agenda</NavLink>
          </div>
          <div className="visit-list">
            {visits.map((visit, index) => (
              <div className="visit-row" key={visit.title}>
                <div className="date-box"><span>{visit.day}</span><strong>{visit.time}</strong></div>
                <div className="timeline-dot" data-first={index === 0} />
                <div className="visit-info"><strong>{visit.title}</strong><span>{visit.client}</span></div>
                <button>Detalhes</button>
              </div>
            ))}
          </div>
        </article>

        <article className="panel activity-panel">
          <div className="panel-head">
            <div><p className="eyebrow">FLUXO</p><h2>Clientes recentes</h2></div>
          </div>
          <div className="client-list">
            {clients.map((client) => (
              <div className="client-row" key={client.id}>
                <div className="avatar">{client.initials}</div>
                <div><strong>{client.name}</strong><span>{client.interest}</span></div>
                <span className={`status status-${client.status.toLowerCase().replaceAll(' ', '-')}`}>{client.status}</span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  )
}

function DataPage({ title, description, columns, rows }) {
  const [query, setQuery] = useState('')
  const filtered = useMemo(
    () => rows.filter((row) => Object.values(row).join(' ').toLowerCase().includes(query.toLowerCase())),
    [query, rows],
  )

  return (
    <main className="page">
      <div className="page-heading">
        <div><p className="eyebrow">GESTÃO</p><h1>{title}</h1></div>
        <button className="primary-button"><Plus size={18} /> Adicionar</button>
      </div>
      <article className="panel table-panel">
        <div className="table-toolbar">
          <div><h2>{title}</h2><p>{description}</p></div>
          <label className="table-search"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar..." /></label>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr></thead>
            <tbody>
              {filtered.map((row, index) => (
                <tr key={row.id || index}>
                  {columns.map((column) => <td key={column.key}>{row[column.key]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </main>
  )
}

const clientColumns = [
  { key: 'name', label: 'Cliente' },
  { key: 'phone', label: 'Telefone' },
  { key: 'interest', label: 'Interesse' },
  { key: 'status', label: 'Status' },
]

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-content">
        <Header onMenu={() => setSidebarOpen(true)} />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clientes" element={<DataPage title="Clientes" description="Acompanhe seus contatos e interesses." columns={clientColumns} rows={clients} />} />
          <Route path="/imoveis" element={<DataPage title="Imóveis" description="Gerencie anúncios e disponibilidade." columns={[{ key: 'name', label: 'Imóvel' }, { key: 'interest', label: 'Tipo' }, { key: 'status', label: 'Status' }]} rows={[{ name: 'Marina 88', interest: 'Apartamento', status: 'Disponível' }, { name: 'Casa Vila Madalena', interest: 'Casa', status: 'Reservado' }]} />} />
          <Route path="/visitas" element={<DataPage title="Visitas" description="Organize visitas e compromissos." columns={[{ key: 'title', label: 'Visita' }, { key: 'client', label: 'Cliente' }, { key: 'time', label: 'Horário' }]} rows={visits} />} />
          <Route path="/atendimentos" element={<DataPage title="Atendimentos" description="Acompanhe oportunidades em andamento." columns={[{ key: 'name', label: 'Cliente' }, { key: 'interest', label: 'Interesse' }, { key: 'status', label: 'Status' }]} rows={clients} />} />
        </Routes>
      </div>
    </div>
  )
}
