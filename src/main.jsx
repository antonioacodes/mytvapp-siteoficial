import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './brand.css'
import './channel-wall.css'
import './catalog.css'
import './watch-access.css'
import './site-polish.css'

function FeatureIcon({ type }) {
  if (type === 'live') return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8M12 17v4" /></svg>
  if (type === 'vod') return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="m10 9 5 3-5 3Z" /></svg>
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 15 5l3.3-.2.8 3.1 2.5 2.1-1.6 2.9.2 3.3-3.1.8-2.1 2.5-2.9-1.6-2.9 1.6-2.1-2.5-3.1-.8.2-3.3L2.4 10l2.5-2.1.8-3.1L9 5Z" /><path d="m9 8 6 8M15 8l-6 8" /></svg>
}
const plans = [
  { name: 'Mensal', price: '19,90', note: 'Liberdade para renovar quando quiser.' },
  { name: 'Trimestral', price: '54,90', note: 'Mais tempo para curtir sem preocupação.', featured: true },
  { name: 'Anual', price: '199,90', note: 'A melhor escolha para o ano inteiro.' }
]

const API_BASE = (import.meta.env.VITE_MYT_API_BASE || 'https://acodes.pro/mytv_backend/api').replace(/\/$/, '')
const defaultBranding = {
  app_name: 'MyTV',
  site_title: 'MyTV — tudo para assistir, do seu jeito',
  logo_url: '/assets/mytv-logo.png',
  favicon_url: '/assets/mytv-logo.png'
}
const BrandingContext = createContext(defaultBranding)

function versionedAsset(url, version) {
  if (!url) return ''
  return `${url}${url.includes('?') ? '&' : '?'}v=${encodeURIComponent(version || Date.now())}`
}

function BrandingProvider({ children }) {
  const [branding, setBranding] = useState(defaultBranding)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API_BASE}/site_branding.php`, { cache: 'no-store', signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(payload => {
        const next = payload?.branding
        if (!next) return
        const merged = { ...defaultBranding, ...next }
        setBranding(merged)
        document.title = merged.site_title || merged.app_name || defaultBranding.site_title
        const iconUrl = versionedAsset(merged.favicon_url || merged.logo_url, merged.cache_bust)
        if (iconUrl) {
          for (const selector of ['link[rel="icon"]', 'link[rel="apple-touch-icon"]']) {
            let element = document.querySelector(selector)
            if (!element) {
              element = document.createElement('link')
              element.rel = selector.includes('apple') ? 'apple-touch-icon' : 'icon'
              document.head.append(element)
            }
            element.href = iconUrl
          }
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  return <BrandingContext.Provider value={branding}>{children}</BrandingContext.Provider>
}

function useBranding() { return useContext(BrandingContext) }
const fallbackEvents = [
  { id: 'demo-1', leagueName: 'Futebol', sportCategory: 'Futebol', homeTeam: 'Partida em destaque', awayTeam: 'Ao vivo', timeStr: '19:30', isLive: true, broadcastChannel: 'MyTV' },
  { id: 'demo-2', leagueName: 'Agenda MyTV', sportCategory: 'Outros', homeTeam: 'Mais esportes', awayTeam: 'Hoje', timeStr: '21:00', isLive: false, broadcastChannel: 'MyTV' }
]
const fallbackChannels = [
  ['globo', 'Globo'], ['sbt', 'SBT'], ['record', 'Record'], ['band', 'Band'], ['redetv', 'RedeTV!'], ['cazetv', 'CazéTV'],
  ['espn', 'ESPN'], ['sportv', 'SporTV'], ['premiere', 'Premiere'], ['tntsports', 'TNT Sports'], ['bandsports', 'BandSports'], ['combate', 'Combate'],
  ['disneyplus', 'Disney+'], ['max', 'Max'], ['amazonprimevideo', 'Prime Video'], ['telecine', 'Telecine'], ['paramountplus', 'Paramount+'], ['appletv1', 'Apple TV+']
].map(([id, name], index) => ({
  id: `fallback-${id}`,
  name,
  poster: `https://embedcanaisdetv.com/images/${id}.png`,
  categories: index < 6 ? ['Canais abertos'] : index < 12 ? ['Esportes'] : ['Filmes e séries']
}))

function Brand() {
  const branding = useBranding()
  const src = versionedAsset(branding.logo_url || defaultBranding.logo_url, branding.cache_bust)
  return <a className="brand" href="/" aria-label={branding.app_name || 'MyTV'}><img src={src} alt={branding.app_name || 'MyTV'} /></a>
}

function Header({ portal, setPortal }) {
  const openWatch = async (event) => { const token = sessionStorage.getItem('mytv_site_token'); if (!token) return; event.preventDefault(); try { const handoff = await siteAccount('create_handoff', { target: 'watch' }, token); location.assign(`https://watch.mytvapp.com.br/?handoff=${encodeURIComponent(handoff.ticket)}`) } catch { location.assign('https://watch.mytvapp.com.br') } }
  return <header className="topbar"><Brand /><nav><a href="#recursos">Recursos</a><a href="#esportes">Esportes</a><a href="#planos">Planos</a></nav><div className="topbar-actions"><a className="watch-link" href="https://watch.mytvapp.com.br" onClick={openWatch}>▶ Assistir</a><button className="outline" onClick={() => setPortal(!portal)}>{portal ? 'Voltar ao site' : 'Minha conta'} <span>↗</span></button></div></header>
}

function DeviceIcon({ type, small = false }) {
  const paths = {
    tv: <><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8M12 17v4" /></>,
    phone: <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>,
    computer: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>
  }
  return <svg className={small ? 'os-icon' : 'device-title-icon'} viewBox="0 0 24 24" aria-hidden="true">{paths[type]}</svg>
}

function WatchAccess() {
  const [hint, setHint] = useState('Assista diretamente pelo navegador.')
  useEffect(() => {
    const ua = navigator.userAgent || ''
    const ios = /iPhone|iPad|iPod/i.test(ua)
    const mac = /Macintosh/i.test(ua)
    const android = /Android/i.test(ua)
    if (ios) setHint('No Safari: toque em Compartilhar e depois em “Adicionar à Tela de Início”.')
    else if (mac) setHint('No Chrome ou Safari, adicione o Watch aos seus apps para abrir como aplicativo.')
    else if (android) setHint('Use o app Android ou abra o Watch direto no navegador.')
  }, [])
  return <div className="watch-access">
    <div><small>DISPONÍVEL PARA VOCÊ</small><div className="device-groups">
      <section><h3><DeviceIcon type="tv" />TV</h3><div><span><DeviceIcon type="tv" small />TV Android</span><span><DeviceIcon type="tv" small />TV Smart</span><span><DeviceIcon type="tv" small />TV Box</span></div></section>
      <section><h3><DeviceIcon type="phone" />Celular</h3><div><span>🤖 Android</span><span> iPhone / iPad</span></div></section>
      <section><h3><DeviceIcon type="computer" />Computador</h3><div><span>⊞ Windows</span><span> macOS</span><span>♧ Linux</span></div></section>
    </div></div><div className="watch-access-action"><a className="watch-primary" href="https://watch.mytvapp.com.br">Assistir no Watch</a><p>{hint}</p></div></div>
}

function LiveMock() {
  return <div className="tv-mock"><div className="tv-nav"><Brand /><span>⌕</span><span>♡</span><span className="avatar">A</span></div><div className="screen-art"><div className="live-pill">● AO VIVO</div><div className="screen-copy"><small>EXPERIÊNCIA MYTV</small><h3>Tudo o que você gosta.<br />Em uma única tela.</h3><p>TV ao vivo, filmes, séries e eventos esportivos.</p><button>Assistir agora <b>→</b></button></div></div><div className="mini-row"><div><span className="mini-icon">◉</span><p><b>Programação atual</b><small>Saiba o que está passando</small></p></div><div><span className="mini-icon">⚽</span><p><b>Esportes ao vivo</b><small>Jogos e eventos do dia</small></p></div></div></div>
}

function goToPlans() { document.querySelector('#planos')?.scrollIntoView({ behavior: 'smooth' }) }

function useOfficialPlans() {
  const [officialPlans, setOfficialPlans] = useState(plans)
  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API_BASE}/get_planos.php`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('planos indisponíveis')))
      .then(payload => {
        if (!Array.isArray(payload.planos) || !payload.planos.length) return
        setOfficialPlans(payload.planos.map((plan, index, all) => ({
          id: plan.id,
          name: plan.nome,
          price: Number(plan.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          note: plan.descricao || `${plan.prazo_dias} dias de acesso MyTV · ${plan.telas} telas`,
          featured: all.length > 1 && index === Math.floor(all.length / 2)
        })))
      }).catch(() => {})
    return () => controller.abort()
  }, [])
  return officialPlans
}

function useShowcaseData() {
  const [data, setData] = useState({ home: null, catalog: null, sports: [] })
  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      fetch(`${API_BASE}/home.php`, { signal: controller.signal }).then(response => response.ok ? response.json() : null),
      fetch(`${API_BASE}/get_tmdb.php`, { signal: controller.signal }).then(response => response.ok ? response.json() : null),
      fetch(`${API_BASE}/get_sports.php`, { signal: controller.signal }).then(response => response.ok ? response.json() : [])
    ]).then(([home, catalog, sports]) => setData({ home, catalog, sports: Array.isArray(sports) ? sports : [] })).catch(() => {})
    return () => controller.abort()
  }, [])
  return data
}

const readableCollection = (key) => ({ destaques: 'Em destaque', mais_assistidos: 'Mais assistidos', lancamentos: 'Lançamentos', acao: 'Ação', comedia: 'Comédia', populares: 'Populares', acao_aventura: 'Ação e aventura', drama: 'Drama', sci_fi: 'Sci-fi e fantasia', animacoes: 'Animações', familia: 'Para a família', tv: 'Séries para crianças' }[key] || key.replaceAll('_', ' '))

function FeatureCards({ onOpen }) {
  const cards = [
    ['live', 'TV ao vivo', 'Canais organizados por categoria, com programação atual e navegação instantânea.', 'Explorar canais', 'violet'],
    ['vod', 'Filmes e séries', 'Encontre algo novo ou continue exatamente de onde parou.', 'Ver catálogo', 'blue'],
    ['sports', 'Esportes', 'Partidas, campeonatos e várias opções de transmissão quando disponíveis.', 'Ver agenda', 'orange']
  ]
  return <div className="feature-grid">{cards.map(([id, title, description, action, tone]) => <article className={`feature-card ${tone}`} key={id} onClick={() => onOpen(id)}><span className="feature-icon"><FeatureIcon type={id} /></span><h3>{title}</h3><p>{description}</p><button type="button" onClick={() => onOpen(id)}>{action} <span>→</span></button></article>)}</div>
}

function BrowsePage({ kind, onBack, officialPlans }) {
  const [channels, setChannels] = useState(fallbackChannels)
  const [activeCategory, setActiveCategory] = useState('Todos')
  const [query, setQuery] = useState('')
  const { catalog, sports } = useShowcaseData()
  useEffect(() => {
    if (kind !== 'live') return
    const controller = new AbortController()
    fetch(`${API_BASE}/site_channels.php`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(payload => { if (Array.isArray(payload?.channels) && payload.channels.length) setChannels(payload.channels) })
      .catch(() => {})
    return () => controller.abort()
  }, [kind])
  useEffect(() => { window.scrollTo(0, 0) }, [kind])
  const goPlans = () => document.querySelector('#planos')?.scrollIntoView({ behavior: 'smooth' })
  if (kind === 'sports') return <><SportsAgenda /><section id="planos" className="plans section"><PlanGrid plans={officialPlans} onChoose={goPlans} /></section></>
  if (kind === 'live') {
    const categories = ['Todos', ...new Set(channels.flatMap(channel => channel.categories || []))]
    const visible = activeCategory === 'Todos' ? channels : channels.filter(channel => (channel.categories || []).includes(activeCategory))
    return <main className="browse-page"><p className="eyebrow">TV AO VIVO</p><h1>Escolha um canal<br />e aproveite a MyTV.</h1><div className="browse-tabs">{categories.slice(0, 14).map(category => <button className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)} key={category}>{category}</button>)}</div><div className="public-channel-grid">{visible.slice(0, 80).map(channel => <button className="public-channel" onClick={goPlans} key={channel.id}><img src={channel.poster} alt={channel.name} onError={(event) => { event.currentTarget.src = '/assets/mytv-logo.png' }} /></button>)}</div><section id="planos" className="plans section"><PlanGrid plans={officialPlans} onChoose={goPlans} /></section></main>
  }
  const sections = useMemo(() => [...Object.entries(catalog?.movies || {}), ...Object.entries(catalog?.series || {})]
    .sort(() => Math.random() - 0.5).slice(0, 7), [catalog])
  const platforms = ['Netflix', 'Prime Video', 'Disney+', 'Max', 'Apple TV+', 'Globoplay']
  return <main className="browse-page vod-browse"><p className="eyebrow">FILMES E SÉRIES</p><h1>Encontre o próximo<br />título para maratonar.</h1><button className="search-cta" onClick={goPlans}>⌕ Pesquise filmes, séries e muito mais <span>→</span></button><section className="platforms"><p>CATÁLOGO COMPLETO DISPONÍVEL DE</p><div>{platforms.map(platform => <button key={platform} onClick={goPlans}>{platform}</button>)}</div></section><div className="vod-collections">{sections.map(([key, items], index) => <section className="vod-row" key={`${key}-${index}`}><h2>{readableCollection(key)}</h2><div>{(items || []).slice(0, 10).map(item => <button className="vod-poster" key={`${key}-${item.id}`} onClick={goPlans}>{item.poster_url && <img src={item.poster_url} alt={item.title} />}<span>{item.title}</span></button>)}</div></section>)}</div><div className="catalog-fade"><button className="primary" onClick={goPlans}>Ver planos e assistir <span>→</span></button></div><section id="planos" className="plans section"><PlanGrid plans={officialPlans} onChoose={goPlans} /></section></main>
}

const planBenefits = ['Canais de TV em 4K, UHD, FHD e HD', 'Mais de 200 mil filmes e séries', 'Principais eventos esportivos do mundo', 'Avaliações IMDb, Metacritic e muito mais', 'Catálogo completo das principais plataformas', 'Sistema anti-travamento', '2 telas simultâneas']

function PlanCard({ plan, onChoose }) { return <article className={`plan ${plan.featured ? 'featured' : ''}`}>{plan.featured && <span className="best">MAIS ESCOLHIDO</span>}<h3>{plan.name}</h3><p>{plan.note}</p><div className="price"><sup>R$</sup><b>{plan.price}</b></div><small>acesso MyTV</small><ul className="plan-benefits">{planBenefits.map(benefit => <li key={benefit}>✓ <span>{benefit}</span></li>)}</ul><button className={plan.featured ? 'primary' : 'outline'} onClick={() => onChoose(plan)}>Escolher plano <span>→</span></button></article> }

function PlanGrid({ plans, onChoose }) { return <><div className="section-heading centered"><p className="eyebrow">ESCOLHA SEU TEMPO</p><h2>Uma assinatura simples.</h2><p>Escolha o plano que funciona melhor para você.</p></div><div className="plan-grid">{plans.map(plan => <PlanCard plan={plan} onChoose={onChoose} key={plan.id || plan.name} />)}</div></> }

function SportsAgenda() {
  const [events, setEvents] = useState(fallbackEvents)
  const [category, setCategory] = useState('Todos')

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API_BASE}/get_sports.php`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('agenda indisponível')))
      .then(payload => { if (Array.isArray(payload) && payload.length) setEvents(payload) })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const categories = useMemo(() => ['Todos', ...new Set(events.map(event => event.sportCategory || 'Outros'))].slice(0, 6), [events])
  const visible = category === 'Todos' ? events : events.filter(event => (event.sportCategory || 'Outros') === category)

  return <section id="esportes" className="sports section sports-agenda"><div className="sports-top"><div><p className="eyebrow">AGENDA MYTV</p><h2>Esportes ao vivo.<br /><em>Do seu jeito.</em></h2><p className="sports-intro">Acompanhe os eventos disponíveis hoje e assista pelo aplicativo MyTV.</p></div><button className="outline" onClick={goToPlans}>Assinar para assistir <span>→</span></button></div><div className="sport-filters">{categories.map(item => <button key={item} className={item === category ? 'active' : ''} onClick={() => setCategory(item)}>{item === 'Todos' ? '◉' : item === 'Futebol' ? '⚽' : item === 'Tênis' ? '◌' : '✦'} {item}</button>)}</div><div className="live-events">{visible.slice(0, 6).map(event => <article className="live-event" key={event.id || `${event.homeTeam}-${event.awayTeam}`}><div className="event-top"><span className={event.isLive ? 'live-pill' : 'time-pill'}>{event.isLive ? '● AO VIVO' : event.timeStr || 'HOJE'}</span><small>{event.leagueName || event.sportCategory || 'Esportes'}</small></div><div className="event-teams"><div>{event.homeBadgeUrl ? <img src={event.homeBadgeUrl} alt="" /> : <span className="team-placeholder">{(event.homeTeam || '?').slice(0, 1)}</span>}<b>{event.homeTeam || 'A confirmar'}</b></div><strong>×</strong><div>{event.awayBadgeUrl ? <img src={event.awayBadgeUrl} alt="" /> : <span className="team-placeholder">{(event.awayTeam || '?').slice(0, 1)}</span>}<b>{event.awayTeam || 'A confirmar'}</b></div></div><footer><span>{event.broadcastChannel || 'Transmissão disponível na MyTV'}</span><button onClick={goToPlans}>Assistir →</button></footer></article>)}</div></section>
}

function ChannelWall() {
  const [channels, setChannels] = useState(fallbackChannels)
  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API_BASE}/site_channels.php`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('canais indisponíveis')))
      .then(payload => { if (Array.isArray(payload.channels) && payload.channels.length) setChannels(payload.channels) })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  const imageUrl = (channel) => {
    const value = String(channel.poster || '').trim()
    if (!value) return ''
    try { return new URL(value, `${API_BASE}/`).href } catch { return '' }
  }
  const canonical = channels.filter(channel => !/^disney\s*\+?\s*\d+\s*$/iu.test(String(channel.name || '')) && imageUrl(channel))
  const catalog = useMemo(() => {
    const items = [...(canonical.length >= 3 ? canonical : fallbackChannels)]
    // Fisher–Yates: evita padrões visuais e preserva cada canal uma única vez
    // antes de a animação começar o próximo ciclo.
    for (let index = items.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1))
      ;[items[index], items[swapIndex]] = [items[swapIndex], items[index]]
    }
    return items
  }, [channels])
  // Cada trilha percorre a grade inteira, começando em pontos diferentes. Assim a
  // vitrine mostra a variedade real antes de repetir qualquer canal.
  const rows = [0, 1, 2].map(row => {
    const offset = Math.floor((catalog.length * row) / 3)
    return [...catalog.slice(offset), ...catalog.slice(0, offset)]
  })
  return <section className="channel-wall-section"><div className="channel-wall-heading"><p className="eyebrow">CANAIS QUE VOCÊ GOSTA</p><h2>Uma TV que nunca<br />fica parada.</h2><p>Uma seleção viva de canais, categorias e conteúdos para você explorar no seu ritmo.</p></div><div className="channel-wall" aria-label="Canais disponíveis na MyTV">{rows.map((row, index) => <div className={`channel-track row-${index + 1}`} key={index}>{[...row, ...row].map((channel, itemIndex) => <div className="channel-tile" key={`${channel.id}-${itemIndex}`}><img src={imageUrl(channel)} alt={channel.name} onError={(event) => { event.currentTarget.closest('.channel-tile')?.remove() }} /></div>)}</div>)}</div><button className="primary wall-cta" onClick={goToPlans}>Conhecer a MyTV <span>→</span></button></section>
}

const legalContent = {
  termos: { eyebrow: 'TERMOS DE USO', title: 'Tudo claro para você assistir com tranquilidade.', intro: 'Estes termos explicam como usar a MyTV e manter a sua conta segura.', sections: [['Uso da conta', 'A conta é pessoal. Mantenha seu ID e sua senha protegidos e não compartilhe o acesso com terceiros.'], ['Assinaturas e pagamentos', 'A ativação ou renovação ocorre após a confirmação do pagamento. Planos, valores e prazos exibidos na área de assinatura são os válidos no momento da compra.'], ['Disponibilidade', 'A programação e o catálogo podem variar de acordo com disponibilidade técnica, regional e atualizações das fontes de conteúdo.'], ['Suporte', 'Caso precise de ajuda, use os canais oficiais de suporte informados nesta página.']] },
  privacidade: { eyebrow: 'PRIVACIDADE', title: 'Seus dados tratados com responsabilidade.', intro: 'A MyTV utiliza somente as informações necessárias para manter sua conta, atendimento e pagamento.', sections: [['Dados que usamos', 'Podemos tratar nome, e-mail, telefone, identificador do dispositivo e dados de assinatura para oferecer acesso e suporte.'], ['Segurança', 'Aplicamos controles de acesso e medidas técnicas para proteger informações da conta. Nunca peça nem compartilhe sua senha em canais não oficiais.'], ['Comunicações', 'Podemos enviar mensagens essenciais sobre sua conta, pagamentos e atendimento.'], ['Seus direitos', 'Você pode solicitar atualização dos seus dados pelos canais oficiais de suporte.']] },
  suporte: { eyebrow: 'SUPORTE MYTV', title: 'Estamos aqui para ajudar.', intro: 'Confira os passos rápidos antes de falar com a equipe.', sections: [['Acesso à conta', 'Tenha em mãos o ID exibido no aplicativo. Pelo portal você pode criar a senha, completar seus dados e renovar o plano.'], ['Problemas para assistir', 'Verifique a conexão, reinicie o aplicativo e tente novamente. Se persistir, informe o canal ou título, horário e seu ID ao suporte.'], ['Pagamentos', 'Após a confirmação do PIX, a assinatura é atualizada automaticamente. Guarde o comprovante até a liberação.'], ['Atendimento', 'Use o canal de suporte informado pelo seu revendedor ou pela equipe MyTV.']] }
}

function SiteFooter({ onOpenPage }) {
  const open = (page) => (event) => { event.preventDefault(); onOpenPage(page) }
  return <footer className="site-footer"><div className="footer-brand"><Brand /><p>TV ao vivo, filmes, séries e esportes em uma experiência feita para você.</p><a className="footer-watch" href="https://watch.mytvapp.com.br">▶ Assistir no Watch</a></div><div><h3>MyTV</h3><a href="#recursos">Recursos</a><a href="#esportes">Esportes</a><a href="#planos">Planos</a></div><div><h3>Atendimento</h3><a href="/suporte" onClick={open('suporte')}>Central de suporte</a><a href="/minha-conta">Minha conta</a><a href="https://watch.mytvapp.com.br">Assistir online</a></div><div><h3>Legal</h3><a href="/termos" onClick={open('termos')}>Termos de uso</a><a href="/privacidade" onClick={open('privacidade')}>Privacidade</a></div><div className="footer-bottom"><p>© {new Date().getFullYear()} MyTV. Todos os direitos reservados.</p><p>Uma experiência digital segura e pensada para todos os seus dispositivos.</p></div></footer>
}

function LegalPage({ page, onBack }) {
  const content = legalContent[page] || legalContent.termos
  return <main className="legal-page"><section><button className="legal-back" onClick={onBack}>← Voltar para a MyTV</button><p className="eyebrow">{content.eyebrow}</p><h1>{content.title}</h1><p className="legal-intro">{content.intro}</p><div className="legal-card">{content.sections.map(([title, text]) => <article key={title}><h2>{title}</h2><p>{text}</p></article>)}</div></section></main>
}

function Landing({ setPortal, officialPlans, onChoosePlan, onOpenPage }) {
  const [browse, setBrowse] = useState('')
  if (browse) return <BrowsePage kind={browse} onBack={() => setBrowse('')} officialPlans={officialPlans} />
  return <><section className="hero"><div className="hero-copy"><p className="eyebrow">MYTV · DO SEU JEITO</p><h1>Uma TV completa.<br /><em>Uma experiência só sua.</em></h1><p className="lead">Canais ao vivo, filmes, séries e esportes em uma experiência rápida, elegante e feita para a sua TV.</p><div className="hero-actions"><button className="primary" onClick={() => document.querySelector('#planos').scrollIntoView({ behavior: 'smooth' })}>Começar agora <span>→</span></button><a className="watch-hero" href="https://watch.mytvapp.com.br">▶ Assistir</a><button className="text-button" onClick={() => document.querySelector('#recursos').scrollIntoView({ behavior: 'smooth' })}>Conheça a MyTV <span>↓</span></button></div><WatchAccess /><div className="trust"><span>✦</span><p><b>Feito para TV</b><small>Experiência pensada para o controle remoto.</small></p></div></div><div className="hero-visual"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><LiveMock /></div></section>
  <section id="recursos" className="features section"><div className="section-heading"><p className="eyebrow">TUDO EM UM SÓ LUGAR</p><h2>Mais conteúdo.<br />Menos complicação.</h2><p>A MyTV organiza tudo que você gosta em uma navegação simples e rápida.</p></div><FeatureCards onOpen={setBrowse} /></section>
  <ChannelWall />
  <SportsAgenda />
  <section id="planos" className="plans section"><PlanGrid plans={officialPlans} onChoose={onChoosePlan} /></section>
  <section className="cta section"><div><p className="eyebrow">PRONTO PARA COMEÇAR?</p><h2>Sua próxima tela favorita<br />começa aqui.</h2></div><button className="primary" onClick={() => setPortal(true)}>Acessar minha conta <span>→</span></button></section>
  <SiteFooter onOpenPage={onOpenPage} /></>
}

async function siteAccount(action, payload = {}, token = '') {
  const response = await fetch(`${API_BASE}/site_account.php`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ action, ...payload })
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok || !data.success) throw new Error(data.message || 'Não foi possível concluir esta ação agora.')
  return data
}

function Portal({ setPortal, officialPlans, selectedPlan, onChoosePlan }) {
  const [step, setStep] = useState('id')
  const [accountId, setAccountId] = useState('')
  const [password, setPassword] = useState('')
  const [profile, setProfile] = useState({ name: '', email: '', phone: '', password: '' })
  const [newProfile, setNewProfile] = useState({ name: '', email: '', phone: '', cpf: '', password: '' })
  const [cpf, setCpf] = useState('')
  const [token, setToken] = useState(() => sessionStorage.getItem('mytv_site_token') || '')
  const [account, setAccount] = useState(null)
  const [payment, setPayment] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const plan = selectedPlan || officialPlans.find(item => item.featured) || officialPlans[0]

  const run = async (task) => { setLoading(true); setError(''); try { await task() } catch (err) { setError(err.message) } finally { setLoading(false) } }
  const saveToken = (value) => { sessionStorage.setItem('mytv_site_token', value); setToken(value) }
  const continueAfterAuth = async (value) => {
    saveToken(value)
    const response = await siteAccount('me', {}, value)
    setAccount(response.account)
    setStep(plan?.id ? 'payment' : 'plans')
  }
  useEffect(() => { if (!token) return; run(() => siteAccount('me', {}, token).then(response => { setAccount(response.account); setStep(plan?.id ? 'payment' : 'plans') })) }, [])
  useEffect(() => {
    if (step !== 'pix' || !token) return undefined
    const checkPayment = () => siteAccount('me', {}, token).then(response => { if (response.account.can_watch) { setAccount(response.account); setPayment(null); setStep('plans'); setError(`Pagamento confirmado. Sua conta MyTV #${response.account.id} está ativa.`) } }).catch(() => {})
    checkPayment(); const timer = window.setInterval(checkPayment, 10000)
    return () => window.clearInterval(timer)
  }, [step, token])

  const lookup = () => run(async () => {
    const response = await siteAccount('lookup', { account_id: accountId })
    setStep(response.needs_completion ? 'complete' : 'login')
  })
  const complete = () => run(async () => {
    const response = await siteAccount('complete_profile', { account_id: accountId, ...profile })
    await continueAfterAuth(response.token)
  })
  const login = () => run(async () => {
    const response = await siteAccount('login', { account_id: accountId, password })
    await continueAfterAuth(response.token)
  })
  const createPix = () => run(async () => {
    const response = await siteAccount('create_pix', { plan_id: plan?.id, cpf }, token)
    setPayment(response.payment)
    setStep('pix')
  })
  const startSubscription = () => run(async () => {
    const response = await siteAccount('start_subscription', { plan_id: plan?.id, ...newProfile })
    saveToken(response.token); setPayment(response.payment); setStep('pix')
  })
  const choose = (item) => { onChoosePlan(item); setPayment(null); setStep('payment') }
  const copyPix = async () => { try { await navigator.clipboard.writeText(payment.pix_code); setError('Código PIX copiado.') } catch { setError('Copie o código PIX manualmente.') } }

  return <main className="checkout-page"><section className="checkout-shell"><Brand />
    {error && <div className={error === 'Código PIX copiado.' ? 'checkout-notice success' : 'checkout-notice'}>{error}</div>}
    {step === 'id' && <section className="checkout-card"><p className="eyebrow">ACESSAR OU ASSINAR</p><h1>Digite o ID da sua TV.</h1><p>Você encontra esse número na tela de configurações do aplicativo MyTV.</p><label>ID MyTV<input value={accountId} onChange={event => setAccountId(event.target.value.replace(/\D/g, ''))} inputMode="numeric" placeholder="Ex.: 41758333" autoFocus /></label><button className="primary" disabled={loading} onClick={lookup}>{loading ? 'Verificando…' : 'Continuar'} <span>→</span></button><button className="link-action" onClick={() => setStep('signup')}>Ainda não tenho ID</button></section>}
    {step === 'signup' && <section className="checkout-card"><p className="eyebrow">CRIAR ASSINATURA</p><h1>Escolha um plano e faça seu cadastro.</h1><p>Assim que o PIX for confirmado, sua conta será ativada e o seu ID MyTV será gerado.</p><div className="checkout-fields"><label>Nome completo<input value={newProfile.name} onChange={event => setNewProfile({ ...newProfile, name: event.target.value })} autoComplete="name" /></label><label>E-mail<input type="email" value={newProfile.email} onChange={event => setNewProfile({ ...newProfile, email: event.target.value })} autoComplete="email" /></label><label>Telefone com DDD<input value={newProfile.phone} onChange={event => setNewProfile({ ...newProfile, phone: event.target.value })} inputMode="tel" autoComplete="tel" /></label><label>CPF do pagador<input value={newProfile.cpf} onChange={event => setNewProfile({ ...newProfile, cpf: event.target.value })} inputMode="numeric" /></label><label>Crie uma senha<input type="password" value={newProfile.password} onChange={event => setNewProfile({ ...newProfile, password: event.target.value })} autoComplete="new-password" /></label></div><div className="checkout-plan-picker">{officialPlans.map(item => <button key={item.id || item.name} className={plan?.id === item.id ? 'selected' : ''} onClick={() => onChoosePlan(item)}><b>{item.name}</b><span>R$ {item.price}</span></button>)}</div><button className="primary" disabled={loading} onClick={startSubscription}>{loading ? 'Gerando PIX…' : 'Gerar PIX'} <span>→</span></button><button className="link-action" onClick={() => setStep('id')}>Já tenho ID</button></section>}
    {step === 'login' && <section className="checkout-card"><p className="eyebrow">BEM-VINDO DE VOLTA</p><h1>Digite sua senha.</h1><p>Conta MyTV #{accountId}</p><label>Senha<input type="password" value={password} onChange={event => setPassword(event.target.value)} autoFocus /></label><button className="primary" disabled={loading} onClick={login}>{loading ? 'Entrando…' : 'Entrar e continuar'} <span>→</span></button><button className="link-action" onClick={() => setStep('id')}>Usar outro ID</button></section>}
    {step === 'complete' && <section className="checkout-card"><p className="eyebrow">COMPLETE SEU CADASTRO</p><h1>Proteja sua conta MyTV.</h1><p>Crie a senha e informe seus dados para vincular esta TV à sua conta.</p><div className="checkout-fields"><label>Nome completo<input value={profile.name} onChange={event => setProfile({ ...profile, name: event.target.value })} autoComplete="name" /></label><label>E-mail<input type="email" value={profile.email} onChange={event => setProfile({ ...profile, email: event.target.value })} autoComplete="email" /></label><label>Telefone com DDD<input value={profile.phone} onChange={event => setProfile({ ...profile, phone: event.target.value })} inputMode="tel" autoComplete="tel" /></label><label>Crie uma senha<input type="password" value={profile.password} onChange={event => setProfile({ ...profile, password: event.target.value })} autoComplete="new-password" /></label></div><button className="primary" disabled={loading} onClick={complete}>{loading ? 'Salvando…' : 'Salvar e continuar'} <span>→</span></button></section>}
    {step === 'plans' && <section className="checkout-card checkout-plans"><p className="eyebrow">ESCOLHA O SEU PLANO</p><h1>Qual plano funciona melhor para você?</h1>{officialPlans.map(item => <button className={item.featured ? 'checkout-plan featured' : 'checkout-plan'} key={item.id || item.name} onClick={() => choose(item)}><span><b>{item.name}</b><small>{item.note}</small></span><strong>R$ {item.price} →</strong></button>)}</section>}
    {step === 'payment' && <section className="checkout-card"><p className="eyebrow">FORMA DE PAGAMENTO</p><h1>Finalize com PIX.</h1><div className="selected-plan"><span>PLANO SELECIONADO</span><b>{plan?.name}</b><strong>R$ {plan?.price}</strong></div><button className="payment-method selected"><span className="pix-mark">PIX</span><span><b>PIX</b><small>Liberação automática após a confirmação.</small></span><i>✓</i></button><label>CPF do pagador<input value={cpf} onChange={event => setCpf(event.target.value)} inputMode="numeric" placeholder="000.000.000-00" /></label><button className="primary" disabled={loading} onClick={createPix}>{loading ? 'Gerando PIX…' : 'Gerar PIX'} <span>→</span></button></section>}
    {step === 'pix' && <section className="checkout-card pix-result"><p className="eyebrow">PIX GERADO</p><h1>Faça o pagamento para liberar.</h1><p>Use o QR Code no seu banco ou copie o código abaixo. A assinatura é atualizada automaticamente após a confirmação.</p>{payment?.qr_code_url && <img className="pix-qr" src={payment.qr_code_url} alt="QR Code PIX" />}<textarea value={payment?.pix_code || ''} readOnly aria-label="Código copia e cola PIX" /><button className="outline copy-pix" onClick={copyPix}>Copiar código PIX</button><small>Pagamento processado por {payment?.provider === 'veopag' ? 'VeoPag' : 'PixUp'}.</small></section>}
    <button className="checkout-back" onClick={() => setPortal(false)}>← Voltar ao site</button>
  </section></main>
}

function App() {
  const initialPage = location.pathname.replace(/^\//, '')
  const [portal, setPortal] = useState(location.pathname.startsWith('/minha-conta'))
  const [legalPage, setLegalPage] = useState(Object.prototype.hasOwnProperty.call(legalContent, initialPage) ? initialPage : '')
  const [selectedPlan, setSelectedPlan] = useState(null)
  const officialPlans = useOfficialPlans()
  useEffect(() => { const ticket = new URLSearchParams(location.search).get('handoff'); if (!ticket) return; siteAccount('consume_handoff', { ticket }).then(result => { sessionStorage.setItem('mytv_site_token', result.token); setPortal(true); history.replaceState({}, '', '/minha-conta') }).catch(() => history.replaceState({}, '', '/')) }, [])
  const choosePlan = (plan) => { setSelectedPlan(plan); setPortal(true); setLegalPage(''); history.pushState({}, '', '/minha-conta'); window.scrollTo(0, 0) }
  const openLegalPage = (page) => { setPortal(false); setLegalPage(page); history.pushState({}, '', `/${page}`); window.scrollTo(0, 0) }
  const closeLegalPage = () => { setLegalPage(''); history.pushState({}, '', '/'); window.scrollTo(0, 0) }
  const togglePortal = (value) => { setPortal(value); setLegalPage(''); history.pushState({}, '', value ? '/minha-conta' : '/'); window.scrollTo(0, 0) }
  return <BrandingProvider><Header portal={portal} setPortal={togglePortal} />{portal ? <Portal setPortal={togglePortal} officialPlans={officialPlans} selectedPlan={selectedPlan} onChoosePlan={choosePlan} /> : legalPage ? <><LegalPage page={legalPage} onBack={closeLegalPage} /><SiteFooter onOpenPage={openLegalPage} /></> : <Landing setPortal={togglePortal} officialPlans={officialPlans} onChoosePlan={choosePlan} onOpenPage={openLegalPage} />}</BrandingProvider>
}
createRoot(document.getElementById('root')).render(<App />)
