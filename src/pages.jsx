import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Plus, Search, Users, Building2, MessageSquareText, Pencil, Trash2, RotateCcw, Clock3, X } from 'lucide-react'
import { apiRequest, getAllPages } from './api'

const enumOptions = {
  clientStatus: ['ATIVO', 'INATIVO', 'CLIENTE_ANTIGO', 'CLIENTE_RECENTE', 'SEM_ALTERACAO_LONGO_TEMPO', 'BLOQUEADO'],
  attendanceStatus: ['NOVO_LEAD', 'PRIMEIRO_CONTATO', 'EM_ATENDIMENTO', 'VISITA_AGENDADA', 'VISITA_REALIZADA', 'PROPOSTA_ENVIADA', 'NEGOCIANDO', 'VENDA_CONCLUIDA', 'PERDIDO', 'INATIVO'],
  propertyStatus: ['DISPONIVEL', 'RESERVADO', 'VENDIDO', 'ALUGADO', 'INATIVO'],
  type: ['CASA', 'APARTAMENTO', 'TERRENO', 'COMERCIAL', 'FAZENDA'],
  purpose: ['VENDA', 'ALUGUEL'],
  sharing: ['PRIVADO', 'COMPARTILHADO'],
  visitStatus: ['AGENDADA', 'CONFIRMADA', 'REMARCADA', 'REALIZADA', 'CANCELADA', 'NAO_COMPARECEU'],
  interest: ['BAIXO', 'MEDIO', 'ALTO'],
}

const configs = {
  clients: {
    title: 'Clientes', subtitle: 'Sua carteira de contatos e interesses.', icon: Users,
    load: () => getAllPages('/clientes/pesquisa'),
    rows: (page) => page,
    fields: [
      { key: 'nome', label: 'Nome', required: true }, { key: 'cpf', label: 'CPF' },
      { key: 'telefone', label: 'Telefone', required: true }, { key: 'email', label: 'E-mail', type: 'email' },
      { key: 'observacoes', label: 'Observações', wide: true, type: 'textarea' },
    ],
    editFields: [
      { key: 'nome', label: 'Nome', required: true }, { key: 'telefone', label: 'Telefone', required: true },
      { key: 'email', label: 'E-mail', type: 'email' },
      { key: 'statusCliente', label: 'Status', type: 'select', options: enumOptions.clientStatus, required: true },
      { key: 'observacoes', label: 'Observações', wide: true, type: 'textarea' },
    ],
    columns: [['nome', 'Nome'], ['telefone', 'Telefone'], ['email', 'E-mail'], ['statusCliente', 'Status']],
    create: (v) => ({ nome: v.nome, cpf: v.cpf || null, telefone: v.telefone, email: v.email || null, observacoes: v.observacoes || null }),
    update: (v) => ({ nome: v.nome, telefone: v.telefone, email: v.email || null, observacoes: v.observacoes || null, statusCliente: v.statusCliente }),
    add: (data) => apiRequest('/clientes', { method: 'POST', body: JSON.stringify(data) }),
    edit: (id, data) => apiRequest(`/clientes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => apiRequest(`/clientes/${id}`, { method: 'DELETE' }),
    reactivate: (id) => apiRequest(`/clientes/${id}/reativar`, { method: 'PATCH' }),
    inactive: (r) => r.statusCliente === 'INATIVO',
  },
  properties: {
    title: 'Imóveis', subtitle: 'Anúncios sob sua responsabilidade.', icon: Building2,
    load: () => getAllPages('/imoveis/meus'),
    rows: (page) => page,
    fields: [
      { key: 'titulo', label: 'Título', required: true }, { key: 'valor', label: 'Valor', type: 'number', required: true },
      { key: 'finalidadeImovel', label: 'Finalidade', type: 'select', options: enumOptions.purpose, required: true },
      { key: 'tipoImovel', label: 'Tipo', type: 'select', options: enumOptions.type, required: true },
      { key: 'cidade', label: 'Cidade' }, { key: 'bairro', label: 'Bairro' },
      { key: 'compartilhamentoImovel', label: 'Compartilhamento', type: 'select', options: enumOptions.sharing },
      { key: 'descricao', label: 'Descrição', wide: true, type: 'textarea' },
    ],
    editFields: [
      { key: 'titulo', label: 'Título' }, { key: 'valor', label: 'Valor', type: 'number' },
      { key: 'finalidadeImovel', label: 'Finalidade', type: 'select', options: enumOptions.purpose },
      { key: 'tipoImovel', label: 'Tipo', type: 'select', options: enumOptions.type },
      { key: 'cidade', label: 'Cidade' }, { key: 'bairro', label: 'Bairro' },
      { key: 'statusImovel', label: 'Status', type: 'select', options: enumOptions.propertyStatus },
      { key: 'compartilhamentoImovel', label: 'Compartilhamento', type: 'select', options: enumOptions.sharing },
      { key: 'descricao', label: 'Descrição', wide: true, type: 'textarea' },
    ],
    columns: [['titulo', 'Título'], ['cidade', 'Cidade'], ['tipoImovel', 'Tipo'], ['finalidadeImovel', 'Finalidade'], ['valor', 'Valor'], ['statusImovel', 'Status']],
    create: (v) => ({ titulo: v.titulo, descricao: v.descricao || null, valor: Number(v.valor), finalidadeImovel: v.finalidadeImovel, tipoImovel: v.tipoImovel, compartilhamentoImovel: v.compartilhamentoImovel || 'PRIVADO', cidade: v.cidade || null, bairro: v.bairro || null }),
    update: (v) => ({ ...v, valor: v.valor === '' ? undefined : Number(v.valor) }),
    add: (data) => apiRequest('/imoveis', { method: 'POST', body: JSON.stringify(data) }),
    edit: (id, data) => apiRequest(`/imoveis/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => apiRequest(`/imoveis/${id}`, { method: 'DELETE' }),
    reactivate: (id) => apiRequest(`/imoveis/${id}/reativar`, { method: 'PATCH' }),
    inactive: (r) => r.statusImovel === 'INATIVO',
  },
  attendances: {
    title: 'Atendimentos', subtitle: 'Acompanhe cada oportunidade do primeiro contato ao fechamento.', icon: MessageSquareText,
    load: () => getAllPages('/atendimentos/pesquisa'),
    rows: (page) => page,
    fields: [
      { key: 'idCliente', label: 'Cliente', type: 'select', optionsFrom: 'clients', required: true },
      { key: 'observacoes', label: 'Observações', type: 'textarea', wide: true },
    ],
    editFields: [
      { key: 'status', label: 'Status', type: 'select', options: enumOptions.attendanceStatus, required: true },
      { key: 'observacoes', label: 'Observações', type: 'textarea', wide: true },
    ],
    columns: [['clientName', 'Cliente'], ['statusAtendimento', 'Status'], ['dataCadastro', 'Criado em'], ['observacoes', 'Observações']],
    create: (v) => ({ idCliente: v.idCliente, observacoes: v.observacoes || null }),
    update: (v) => ({ status: v.status, observacoes: v.observacoes || null }),
    add: (data) => apiRequest('/atendimentos', { method: 'POST', body: JSON.stringify(data) }),
    edit: (id, data) => apiRequest(`/atendimentos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => apiRequest(`/atendimentos/${id}`, { method: 'DELETE' }),
    inactive: (r) => ['VENDA_CONCLUIDA', 'PERDIDO', 'INATIVO'].includes(r.statusAtendimento),
  },
  brokers: {
    title: 'Corretores', subtitle: 'Corretores vinculados à sua conta.', icon: Users,
    load: () => getAllPages('/corretores/pesquisa'),
    rows: (page) => page,
    columns: [['nome', 'Nome'], ['creci', 'CRECI'], ['cpf', 'CPF'], ['ativo', 'Situação'], ['dataCadastro', 'Cadastro']],
    fields: [],
    inactive: (r) => r.ativo === false,
    readOnly: true,
  },
  visits: {
    title: 'Visitas', subtitle: 'Compromissos vinculados aos atendimentos.', icon: CalendarDays,
    columns: [['clientName', 'Cliente'], ['propertyTitle', 'Imóvel'], ['dataHoraAgendada', 'Agendada para'], ['statusVisita', 'Status'], ['interesseCliente', 'Interesse']],
    fields: [
      { key: 'idAtendimento', label: 'Atendimento', type: 'select', optionsFrom: 'attendances', required: true },
      { key: 'idImovel', label: 'Imóvel', type: 'select', optionsFrom: 'properties', required: true },
      { key: 'dataHoraAgendada', label: 'Data e hora', type: 'datetime-local', required: true },
      { key: 'observacoes', label: 'Observações', type: 'textarea', wide: true },
    ],
    create: (v) => ({ idAtendimento: v.idAtendimento, idImovel: v.idImovel, dataHoraAgendada: v.dataHoraAgendada, observacoes: v.observacoes || null }),
    update: (v) => ({ dataHoraAgendada: v.dataHoraAgendada || null, dataHoraRealizada: v.dataHoraRealizada || null, statusVisita: v.statusVisita || null, interesseCliente: v.interesseCliente || null, observacoes: v.observacoes || null }),
    editFields: [
      { key: 'dataHoraAgendada', label: 'Data e hora', type: 'datetime-local' },
      { key: 'statusVisita', label: 'Status', type: 'select', options: enumOptions.visitStatus },
      { key: 'interesseCliente', label: 'Interesse', type: 'select', options: enumOptions.interest },
      { key: 'observacoes', label: 'Observações', type: 'textarea', wide: true },
    ],
    inactive: (r) => ['CANCELADA', 'REALIZADA', 'NAO_COMPARECEU'].includes(r.statusVisita),
  },
}

function dateLabel(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.valueOf()) ? value : date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: value.includes('T') ? 'short' : undefined })
}

function normalizeRows(resource, rows) {
  return rows.map((row) => ({
    ...row,
    clientName: row.cliente?.nome || row.atendimento?.cliente?.nome || '—',
    propertyTitle: row.imovel?.titulo || '—',
    dataCadastro: dateLabel(row.dataCadastro),
    dataHoraAgendada: dateLabel(row.dataHoraAgendada),
    valor: row.valor != null ? Number(row.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—',
  }))
}

function FormModal({ title, fields, initial = {}, optionsData = {}, onClose, onSubmit, busy }) {
  const [values, setValues] = useState(() => Object.fromEntries(Object.entries(initial).map(([key, value]) => [
    key,
    typeof value === 'string' && fields.some((field) => field.key === key && field.type === 'datetime-local')
      ? value.slice(0, 16)
      : value ?? '',
  ])))
  const [error, setError] = useState('')
  const change = (key, value) => setValues((current) => ({ ...current, [key]: value }))
  async function submit(event) {
    event.preventDefault()
    setError('')
    try { await onSubmit(values) } catch (e) { setError(e.message) }
  }
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section className="form-modal" role="dialog" aria-modal="true">
      <div className="modal-head"><h2>{title}</h2><button className="icon-button" onClick={onClose}><X size={20} /></button></div>
      <form className="form-grid" onSubmit={submit}>
        {fields.map((field) => <label key={field.key} className={field.wide ? 'form-span' : ''}>{field.label}
          {field.type === 'textarea' ? <textarea required={field.required} value={values[field.key] || ''} onChange={(e) => change(field.key, e.target.value)} />
            : field.type === 'select' ? <select required={field.required} value={values[field.key] || ''} onChange={(e) => change(field.key, e.target.value)}>
              <option value="">Selecione</option>{(field.options || optionsData[field.optionsFrom] || []).map((option) => typeof option === 'string'
                ? <option key={option} value={option}>{option.replaceAll('_', ' ')}</option>
                : <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
              : <input required={field.required} type={field.type || 'text'} step={field.type === 'number' ? '0.01' : undefined} value={values[field.key] || ''} onChange={(e) => change(field.key, e.target.value)} />}
        </label>)}
        {error && <div className="error-banner form-span">{error}</div>}
        <div className="modal-actions form-span"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button className="primary-button" disabled={busy}>{busy ? 'Salvando...' : 'Salvar'}</button></div>
      </form>
    </section>
  </div>
}

export function ManagementPage({ resource }) {
  const config = configs[resource]
  const [rows, setRows] = useState([])
  const [optionsData, setOptionsData] = useState({})
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const load = useCallback(async () => {
    setError('')
    try {
      if (resource === 'visits') {
        const [attendanceRows, propertyRows] = await Promise.all([getAllPages('/atendimentos/pesquisa'), getAllPages('/imoveis/meus')])
        const visitsByAttendance = await Promise.all(attendanceRows.map(async (attendance) => {
          const visits = await getAllPages(`/atendimentos/${attendance.id}/visitas/pesquisa`, { 'id-atendimento': attendance.id })
          return visits.map((visit) => ({ ...visit, atendimento: visit.atendimento || attendance }))
        }))
        setRows(visitsByAttendance.flat().map((visit) => ({ ...visit, idAtendimento: visit.atendimento?.id })))
        setOptionsData({
          attendances: attendanceRows.map((a) => ({ id: a.id, label: `${a.cliente?.nome || 'Cliente'} · ${a.statusAtendimento}` })),
          properties: propertyRows.map((p) => ({ id: p.id, label: `${p.titulo} · ${p.cidade || 'Sem cidade'}` })),
        })
      } else {
        const result = await config.load()
        const data = config.rows(result)
        setRows(data)
        if (resource === 'attendances') setOptionsData({ clients: (await getAllPages('/clientes/pesquisa')).map((item) => ({ id: item.id, label: item.nome })) })
      }
    } catch (e) { setError(e.message); setRows([]) }
  }, [config, resource])
  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => normalizeRows(resource, rows).filter((row) =>
    Object.values(row).join(' ').toLowerCase().includes(query.toLowerCase())), [resource, rows, query])
  const fields = modal?.row ? config.editFields || config.fields : config.fields
  const title = config.title

  async function save(values) {
    setBusy(true)
    try {
      const payload = modal.row ? config.update(values) : config.create(values)
      if (resource === 'visits') {
        if (modal.row) {
          await apiRequest(`/atendimentos/${modal.row.atendimento.id}/visitas/${modal.row.id}`, { method: 'PUT', body: JSON.stringify(payload) })
        } else {
          const { idAtendimento, ...body } = payload
          await apiRequest(`/atendimentos/${idAtendimento}/visitas`, { method: 'POST', body: JSON.stringify(body) })
        }
      } else if (modal.row) await config.edit(modal.row.id, payload)
      else await config.add(payload)
      setModal(null)
      setNotice('Alterações salvas.')
      await load()
    } finally { setBusy(false) }
  }

  async function action(row, actionType) {
    if (actionType === 'remove' && !window.confirm(`Deseja inativar ${resource === 'clients' ? 'este cliente' : 'este imóvel/registro'}?`)) return
    setError('')
    try {
      if (resource === 'visits') {
        const path = `/atendimentos/${row.atendimento.id}/visitas/${row.id}`
        await apiRequest(actionType === 'remove' ? path : `${path}/reativar`, { method: actionType === 'remove' ? 'DELETE' : 'PATCH' })
      } else if (actionType === 'remove') await config.remove(row.id)
      else await config.reactivate(row.id)
      setNotice(actionType === 'remove' ? 'Registro inativado.' : 'Registro reativado.')
      await load()
    } catch (e) { setError(e.message) }
  }

  return <main className="page">
    <div className="page-heading"><div><p className="eyebrow">GESTÃO</p><h1>{title}</h1><p className="page-subtitle">{config.subtitle}</p></div>
      {!config.readOnly && <button className="primary-button" onClick={() => { setNotice(''); setModal({}) }}><Plus size={18} /> Novo</button>}
    </div>
    {error && <div className="error-banner page-alert">{error} <button onClick={load}>Tentar novamente</button></div>}
    {notice && <div className="success-banner page-alert">{notice}<button onClick={() => setNotice('')}><X size={14} /></button></div>}
    <section className="panel table-panel">
      <div className="table-toolbar"><div><h2>{title} <span className="count-badge">{rows.length}</span></h2><p>Pesquise e gerencie seus registros.</p></div>
        <label className="table-search"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar..." /></label></div>
      <div className="table-wrap"><table><thead><tr>{config.columns.map(([key, label]) => <th key={key}>{label}</th>)}<th>Ações</th></tr></thead>
        <tbody>{filtered.map((row) => <tr key={row.id}>{config.columns.map(([key]) => <td key={key}>{row[key] || '—'}</td>)}
          <td className="row-actions">
            {resource !== 'brokers' && <button title="Editar" onClick={() => {
              const raw = rows.find((r) => r.id === row.id)
              const editRow = resource === 'attendances' ? { ...raw, status: raw.statusAtendimento } : raw
              setModal({ row: editRow })
            }}><Pencil size={16} /></button>}
            {config.inactive(row) ? (config.reactivate || resource === 'visits') && <button title="Reativar" onClick={() => action(row, 'reactivate')}><RotateCcw size={16} /></button>
              : config.remove || resource === 'visits' ? <button title="Inativar" onClick={() => action(row, 'remove')}><Trash2 size={16} /></button> : null}
            {resource === 'visits' && <button title="Histórico" onClick={async () => {
              try { const history = await apiRequest(`/atendimentos/${row.atendimento.id}/visitas/${row.id}/historicos`); window.alert(history.map((h) => `${dateLabel(h.dataHoraCadastro)} — ${h.descricao}`).join('\n') || 'Sem histórico.') } catch (e) { setError(e.message) }
            }}><Clock3 size={16} /></button>}
          </td>
        </tr>)}
        {!filtered.length && <tr><td className="empty-row" colSpan={config.columns.length + 1}>{error ? 'Não foi possível carregar os dados.' : 'Nenhum registro encontrado.'}</td></tr>}
        </tbody></table></div>
    </section>
    {modal && <FormModal title={`${modal.row ? 'Editar' : 'Novo'} ${title.toLowerCase().replace(/s$/, '')}`} fields={fields} initial={modal.row || {}} optionsData={optionsData} onClose={() => setModal(null)} onSubmit={save} busy={busy} />}
  </main>
}

async function loadSelectOptions(path, key) {
  const page = await getPage(path)
  return (page.content || []).map((item) => ({ id: item.id, label: item[key] }))
}

export function InvitationsPage() {
  const [email, setEmail] = useState('')
  const [perfil, setPerfil] = useState('CORRETOR')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  async function submit(event) {
    event.preventDefault()
    setBusy(true); setError(''); setSuccess('')
    try {
      const result = await apiRequest('/convites/criar-convite', { method: 'POST', body: JSON.stringify({ email, perfilUsuario: perfil }) })
      setSuccess(`Convite enviado para ${email}${result?.status ? ` (${result.status})` : ''}.`)
      setEmail('')
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  return <main className="page">
    <div className="page-heading"><div><p className="eyebrow">EQUIPE</p><h1>Convites</h1><p className="page-subtitle">Convide corretores para colaborar com sua conta.</p></div></div>
    <section className="panel invite-panel"><h2>Enviar convite</h2><p>O backend envia o convite por e-mail.</p>
      <form className="invite-form" onSubmit={submit}><label>E-mail do corretor<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@exemplo.com" /></label>
        <label>Perfil<select value={perfil} onChange={(e) => setPerfil(e.target.value)}><option value="ROLE_CORRETOR_VINCULADO">Corretor vinculado</option><option value="ROLE_GERENTE">Gerente</option><option value="ROLE_IMOBILIARIA">Imobiliária</option></select></label>
        <button className="primary-button" disabled={busy}><Plus size={18} />{busy ? 'Enviando...' : 'Enviar convite'}</button>
      </form>
      {error && <div className="error-banner">{error}</div>}{success && <div className="success-banner">{success}</div>}
      <p className="auth-note">A listagem de convites ainda não existe na API; esta tela usa o endpoint disponível para criação.</p>
    </section>
  </main>
}

export function Dashboard() {
  const [data, setData] = useState({ clients: [], attendances: [], properties: [], visits: [] })
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [clientRows, attendRows, propertyRows] = await Promise.all([
          getAllPages('/clientes/pesquisa'), getAllPages('/atendimentos/pesquisa'), getAllPages('/imoveis/meus'),
        ])
        const visitLists = await Promise.all(attendRows.map(async (a) => {
          const visits = await getAllPages(`/atendimentos/${a.id}/visitas/pesquisa`, { 'id-atendimento': a.id })
          return visits.map((v) => ({ ...v, attendance: a }))
        }))
        if (active) setData({ clients: clientRows, attendances: attendRows, properties: propertyRows, visits: visitLists.flat() })
      } catch (e) { if (active) setError(e.message) }
    }
    load()
    return () => { active = false }
  }, [])
  const upcoming = [...data.visits].filter((v) => v.dataHoraAgendada).sort((a, b) => a.dataHoraAgendada.localeCompare(b.dataHoraAgendada)).slice(0, 5)
  const stats = [
    ['Clientes', data.clients.length, Users, '/clientes'],
    ['Atendimentos ativos', data.attendances.filter((a) => !['VENDA_CONCLUIDA', 'PERDIDO', 'INATIVO'].includes(a.statusAtendimento)).length, MessageSquareText, '/atendimentos'],
    ['Imóveis', data.properties.length, Building2, '/imoveis'],
    ['Visitas agendadas', data.visits.filter((v) => ['AGENDADA', 'CONFIRMADA', 'REMARCADA'].includes(v.statusVisita)).length, CalendarDays, '/visitas'],
  ]
  return <main className="page">
    <div className="page-heading"><div><p className="eyebrow">{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' }).format(new Date()).toUpperCase()}</p><h1>Visão geral</h1><p className="page-subtitle">Resumo atualizado diretamente da sua conta.</p></div><Link className="primary-button" to="/atendimentos"><Plus size={18} /> Novo atendimento</Link></div>
    {error && <div className="error-banner page-alert">{error}</div>}
    <section className="stats-grid">{stats.map(([label, value, Icon, link]) => <Link className="stat-card" to={link} key={label}><div className="stat-icon"><Icon size={18} /></div><span>{label}</span><strong>{value}</strong><small>Ver detalhes →</small></Link>)}</section>
    <section className="dashboard-grid">
      <article className="panel agenda-panel"><div className="panel-head"><div><p className="eyebrow">AGENDA</p><h2>Próximas visitas</h2></div><Link to="/visitas">Ver todas</Link></div>
        <div className="visit-list">{upcoming.map((visit) => <div className="visit-row" key={visit.id}>
          <div className="date-box"><span>{new Date(visit.dataHoraAgendada).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span><strong>{new Date(visit.dataHoraAgendada).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</strong></div>
          <div className="timeline-dot" data-first="false" /><div className="visit-info"><strong>{visit.imovel?.titulo || 'Visita ao imóvel'}</strong><span>{visit.attendance?.cliente?.nome || 'Cliente'} · {visit.statusVisita}</span></div>
        </div>)}{!upcoming.length && <div className="empty-state">Nenhuma visita agendada ainda.</div>}</div>
      </article>
      <article className="panel activity-panel"><div className="panel-head"><div><p className="eyebrow">CARTEIRA</p><h2>Clientes recentes</h2></div><Link to="/clientes">Ver todos</Link></div>
        <div className="client-list">{data.clients.slice(0, 5).map((client) => <div className="client-row" key={client.id}>
          <div className="avatar">{(client.nome || '?').split(' ').slice(0, 2).map((s) => s[0]).join('').toUpperCase()}</div><div><strong>{client.nome}</strong><span>{client.telefone}</span></div><span className="status">{client.statusCliente}</span>
        </div>)}{!data.clients.length && <div className="empty-state">Seus clientes aparecerão aqui.</div>}</div>
      </article>
    </section>
  </main>
}

export default null
