import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  Building2, CalendarDays, ChevronDown, CircleUserRound, LayoutDashboard, LogOut,
  Menu, MessageSquareText, Users, X, UserRound, MailPlus,
} from 'lucide-react'
import { apiRequest, beginLogin, finishLogin, isAuthenticated, registerBroker, signOut } from './api'
import { Dashboard, ManagementPage, InvitationsPage } from './pages'

function Logo() {
  return <div className="logo"><div className="logo-mark"><Building2 size={20} /></div><div><strong>Aux</strong>Corretor</div></div>
}

function Sidebar({ open, onClose }) {
  const nav = [
    ['/', 'Visão geral', LayoutDashboard],
    ['/clientes', 'Clientes', Users],
    ['/atendimentos', 'Atendimentos', MessageSquareText],
    ['/visitas', 'Visitas', CalendarDays],
    ['/imoveis', 'Imóveis', Building2],
    ['/corretores', 'Corretores', UserRound],
    ['/convites', 'Convites', MailPlus],
  ]
  return <>
    {open && <button className="sidebar-backdrop" aria-label="Fechar menu" onClick={onClose} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-head"><Logo /><button className="icon-button sidebar-close" onClick={onClose}><X size={20} /></button></div>
      <nav>{nav.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/'} onClick={onClose}><Icon size={19} />{label}</NavLink>)}</nav>
      <button className="sidebar-user" onClick={() => { signOut(); window.location.assign('/login') }}>
        <div className="avatar"><CircleUserRound size={18} /></div>
        <div><strong>Sessão autenticada</strong><span>Sair da conta</span></div><LogOut size={16} />
      </button>
    </aside>
  </>
}

function Header({ onMenu }) {
  const location = useLocation()
  return <header className="header">
    <button className="icon-button menu-button" onClick={onMenu}><Menu size={22} /></button>
    <div className="header-title">{location.pathname === '/' ? 'Painel' : location.pathname.slice(1).replace(/^./, (c) => c.toUpperCase())}</div>
    <div className="header-api">AuxCorretor <span>•</span> conectado à API</div>
  </header>
}

function AuthPage({ signup = false }) {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [values, setValues] = useState({})
  const navigate = useNavigate()
  const set = (key) => (event) => setValues((current) => ({ ...current, [key]: event.target.value }))

  async function login() {
    setError('')
    try { setLoading(true); await beginLogin() } catch (e) { setError(e.message); setLoading(false) }
  }

  async function submitRegistration(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await registerBroker({
        conta: {
          nome: values.contaNome,
          documento: values.documento,
          emailResponsavel: values.email,
          telefoneResponsavel: values.telefone,
          plano: values.plano,
        },
        corretor: { nome: values.nome, bio: values.bio, cpf: values.cpf, creci: values.creci },
        credencialUsuario: {
          nomeExibicao: values.nome,
          email: values.email,
          login: values.login,
          senha: values.senha,
        },
      })
      navigate('/login', { state: { message: 'Cadastro criado. Entre para acessar sua conta.' } })
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  return <main className="auth-page">
    <div className="auth-brand"><Logo /><div className="auth-art"><span>Seu dia a dia,<br />mais organizado.</span><p>Clientes, imóveis e oportunidades em um só lugar.</p></div></div>
    <section className="auth-card">
      <p className="eyebrow">{signup ? 'COMECE POR AQUI' : 'BEM-VINDO DE VOLTA'}</p>
      <h1>{signup ? 'Crie sua conta' : 'Acesse sua conta'}</h1>
      <p className="auth-subtitle">{signup ? 'Cadastre-se como corretor individual.' : 'Entre para acompanhar sua carteira e agenda.'}</p>
      {error && <div className="error-banner">{error}</div>}
      {!signup ? <>
        <button className="primary-button auth-submit" onClick={login} disabled={loading}>{loading ? 'Redirecionando...' : 'Entrar com sua conta'}</button>
        <p className="auth-note">A autenticação é protegida pelo servidor OAuth2 do AuxCorretor.</p>
        <Link className="auth-switch" to="/cadastro">Ainda não tem uma conta? Cadastre-se</Link>
      </> : <form className="form-grid" onSubmit={submitRegistration}>
        <label>Nome completo<input required value={values.nome || ''} onChange={set('nome')} /></label>
        <label>Bio profissional<input required value={values.bio || ''} onChange={set('bio')} /></label>
        <label>CPF<input required value={values.cpf || ''} onChange={set('cpf')} /></label>
        <label>CRECI<input required value={values.creci || ''} onChange={set('creci')} /></label>
        <label>Nome da conta<input required value={values.contaNome || ''} onChange={set('contaNome')} /></label>
        <label>Documento da conta<input required value={values.documento || ''} onChange={set('documento')} /></label>
        <label>E-mail<input required type="email" value={values.email || ''} onChange={set('email')} /></label>
        <label>Telefone<input required value={values.telefone || ''} onChange={set('telefone')} /></label>
        <label>Login<input required value={values.login || ''} onChange={set('login')} /></label>
        <label>Senha<input required type="password" minLength="8" value={values.senha || ''} onChange={set('senha')} /></label>
        <label className="form-span">Plano<select required value={values.plano || ''} onChange={set('plano')}><option value="">Selecione</option>{['CORRETOR_INDIVIDUAL_BASIC', 'CORRETOR_INDIVIDUAL_PLUS', 'CORRETOR_INDIVIDUAL_PREMIUM'].map((p) => <option key={p}>{p}</option>)}</select></label>
        <button className="primary-button auth-submit form-span" disabled={loading}>{loading ? 'Criando conta...' : 'Criar conta'}</button>
        <Link className="auth-switch form-span" to="/login">Já tem uma conta? Entrar</Link>
      </form>}
    </section>
  </main>
}

function OAuthCallback() {
  const [error, setError] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    const code = query.get('code')
    if (query.get('error')) { setError(query.get('error_description') || query.get('error')); return }
    if (!code) { setError('O servidor não retornou o código de autorização.'); return }
    finishLogin(code, query.get('state')).then(() => navigate('/', { replace: true })).catch((e) => setError(e.message))
  }, [navigate])
  return <main className="auth-page callback-page"><section className="auth-card">
    <Logo /><h1>{error ? 'Não foi possível entrar' : 'Validando seu acesso...'}</h1>
    {error ? <><div className="error-banner">{error}</div><Link className="auth-switch" to="/login">Voltar ao login</Link></> : <p className="auth-subtitle">Aguarde enquanto confirmamos sua sessão.</p>}
  </section></main>
}

function PrivateLayout() {
  const [open, setOpen] = useState(false)
  return <div className="app-shell">
    <Sidebar open={open} onClose={() => setOpen(false)} />
    <div className="app-content"><Header onMenu={() => setOpen(true)} />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/clientes" element={<ManagementPage resource="clients" />} />
        <Route path="/atendimentos" element={<ManagementPage resource="attendances" />} />
        <Route path="/visitas" element={<ManagementPage resource="visits" />} />
        <Route path="/imoveis" element={<ManagementPage resource="properties" />} />
        <Route path="/corretores" element={<ManagementPage resource="brokers" />} />
        <Route path="/convites" element={<InvitationsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  </div>
}

function Protected() {
  return isAuthenticated() ? <PrivateLayout /> : <Navigate to="/login" replace />
}

export default function App() {
  return <BrowserRouter><Routes>
    <Route path="/login" element={isAuthenticated() ? <Navigate to="/" replace /> : <AuthPage />} />
    <Route path="/cadastro" element={<AuthPage signup />} />
    <Route path="/oauth/callback" element={<OAuthCallback />} />
    <Route path="/*" element={<Protected />} />
  </Routes></BrowserRouter>
}
