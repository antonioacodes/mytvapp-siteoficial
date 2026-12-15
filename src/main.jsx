import { createContext, useContext, useEffect, useRef, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './brand.css'
import './channel-wall.css'
import './catalog.css'
import './watch-access.css'
import './site-polish.css'
import './official.css'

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
function ChannelLogo({ channel }) {
  const [failed, setFailed] = useState(false)
  if (failed || !channel.poster?.trim()) return null
  try {
    const url = new URL(channel.poster, API_BASE + '/')
    if (!['http:', 'https:'].includes(url.protocol)) return null
    return <img src={url.href} alt={channel.name} onError={() => setFailed(true)} />
  } catch { return null }
}

function publicLabel(value) {
  const name = String(value || '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim()
  return /up[\s_-]*tv|rd\s*canais|rei\s*dos\s*canais|embed|provedor|fonte|https?:|\.m3u8|stream/iu.test(name) ? '' : name
}

const icons = [
  [/todos/i, 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
  [/americano|rugby/i, 'M3 21Q1 1 21 3Q23 23 3 21ZM8 16l8-8m-6 2 4 4m-2-6 4 4m-8 0 4 4'],
  [/fut|soccer/i, 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20ZM12 7l5 4-2 5H9l-2-5ZM12 2v5m5 4 4-2m-6 7 3 4m-9-4-3 4m1-9L3 9'],
  [/basq|nba/i, 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20ZM2 12h20M12 2v20M6 4q6 8 0 16M18 4q-6 8 0 16'],
  [/v[oô]lei/i, 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20ZM12 12Q8 7 12 2M12 12q7 0 9 4M12 12q-3 6-8 6M6 4q-2 6 3 11m5-9q4 0 8 5M8 21q6-2 8-7'],
  [/t[eê]nis/i, 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20ZM2 12Q12 12 12 2M12 22Q12 12 22 12'],
  [/mma|ufc|box|luta/i, 'M7 17l-3-5V7a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v4l-2 6ZM7 17v5h10v-5M19 9h-4a3 3 0 0 0-3 3v1M9 3v4m5-4v4'],
  [/motor|auto|f[oó]rmula|corrida/i, 'M4 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0M4 8q4-2 8 0t8 0M12 3v11'],
  [/base|beise/i, 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20ZM5 5q9 7 0 14M19 5q-9 7 0 14M7 10l3-1m4 0 3 1M7 14l3 1m4 0 3-1'],
  [/h[oó]quei|hockey/i, 'M3 3l7 16q1 2 3 2h7v-4h-8L6 2ZM15 11h6v3h-6Z']
]
function SportIcon({ name }) {
  const path = icons.find(([pattern]) => pattern.test(name))?.[1] ||
    'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v6m-5 0h10'
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={path} /></svg>
}

function MyTVIcon({ labeled = false }) {
  const image = <img className="mytv-app-icon" src="/assets/mytv-app.jpg" width="88" height="88" alt={labeled ? '' : 'MyTV'} />
  return labeled ? <figure className="shortcut-preview">{image}<figcaption>MyTV</figcaption></figure> : image
}

function TvDownload({items, error}) {
  const latest = items?.[0]
  const apk = /^https?:\/\/[^\s]+$/i.test(latest?.link_download) && latest.link_download
  return <main className="guide tv-page" id="baixar">
    <section className="tv-hero">
      <div>
        <p className="eyebrow">APK EXCLUSIVO PARA ANDROID TV</p>
        <h1>MyTV na sua <span>Android TV</span></h1>
        <p>Abra esta página no navegador da TV para baixar o APK ou use o código no aplicativo Downloader.</p>
        {error ? <p role="alert">Falha ao buscar a versão. <a href="/baixar/">Tentar novamente</a></p> :
          !items ? <p role="status">Buscando versão…</p> :
          !latest ? <p>Nenhuma versão disponível no momento.</p> : <>
            {apk && <a className="primary tv-apk" href={apk}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/></svg>Baixar APK para TV</a>}
            {!apk && !latest.downloader_code && <p>Download indisponível no momento.</p>}
            <small>Versão {latest.versao} · Build {latest.build}</small>
          </>}
        <a href="/atualizacoes/">Ver versões anteriores →</a>
      </div>
      <div className="tv-frame">
        <div className="tv-display">
          <MyTVIcon />
          {latest?.downloader_code && <><span>Código do Downloader</span><strong>{latest.downloader_code}</strong></>}
        </div>
      </div>
    </section>
    <h2>Como instalar na TV</h2>
    <ol className="tv-steps">
      <li><b>Baixe o APK</b>Use o botão acima na TV ou digite o código no Downloader.</li>
      <li><b>Instale na TV</b>Abra o arquivo baixado e selecione “Instalar”.</li>
      <li><b>Guarde seu ID</b>Abra a MyTV e anote o ID em Configurações para entrar no Watch.</li>
    </ol>
    <aside className="tv-other"><div><b>No celular ou computador?</b><p>Abra o Watch e salve um atalho para assistir sem baixar o APK.</p></div>
      <a href="/tutorial/">Como criar o atalho</a><a className="primary" href="https://watch.mytvapp.com.br/" onClick={openWatch}>Abrir o Watch →</a>
    </aside>
  </main>
}

function Updates() {
  const download = location.pathname.startsWith('/baixar')
  const [items, setItems] = useState(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch(API_BASE + '/site_updates.php', { signal: controller.signal })
      .then(async response => {
        const data = await response.json()
        if (!response.ok || !Array.isArray(data.updates)) throw new Error()
        setItems(data.updates.slice(0, 3))
      })
      .catch(() => { if (!controller.signal.aborted) setError(true) })
    return () => controller.abort()
  }, [])
  if (download) return <TvDownload items={items} error={error}/>
  return <main className="guide">
    <p className="eyebrow">APK EXCLUSIVO PARA ANDROID TV</p><h1>Atualizações</h1>
    {error ? <p role="alert">Não foi possível carregar as versões. <a href="/atualizacoes">Tentar novamente</a></p> :
      !items ? <p role="status">Buscando versões…</p> : !items.length ? <p>Nenhuma versão publicada.</p> :
      items.map((item, index) => <article className="release" key={index}>
        <div className="release-meta">{!index && <strong>Mais recente</strong>} Versão {item.versao} · Build {item.build}</div>
        <h2>{item.nome_atualizacao}</h2>
        <p>{item.descricao?.trim() || 'Sem informação disponível.'}</p>
        <div className="download-row">
          {/^https?:\/\/[^\s]+$/i.test(item.link_download) && <a className="primary" href={item.link_download}>Baixar APK ↓</a>}
          <span>Downloader <b>{item.downloader_code || 'Não informado'}</b></span>
        </div>
      </article>)}
  </main>
}

const openWatch = async (event) => { const token = localStorage.getItem('mytv_site_token'); if (!token) return; event.preventDefault(); try { const handoff = await siteAccount('create_handoff', { target: 'watch' }, token); location.assign(`https://watch.mytvapp.com.br/?handoff=${encodeURIComponent(handoff.ticket)}`) } catch { location.assign('https://watch.mytvapp.com.br') } }

function WhatsApp() {
  return <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" style={{verticalAlign:'middle',marginRight:6}}>
    <path fill="none" stroke="currentColor" strokeWidth="1.8" d="M3 21l1.3-4.6a9.5 9.5 0 1 1 3.5 3.5Z"/>
    <path fill="currentColor" d="M8 6.8q-2 1.4-.8 4.2 2.5 5 7.9 6 2.7.2 2.9-2.6l-3-1.6-1.5 1.5q-2.8-1.2-3.9-3.8L11 9 9.8 6.6Z"/>
  </svg>
}

const shortcuts = {
  Android: ['Adicione o Watch à tela inicial', 'Abra a página inicial do Watch no Chrome e toque em ⋮.', 'Escolha “Instalar e criar atalho” ou “Adicionar à tela inicial”, conforme a versão.', 'Toque em “Instalar” ou “Criar atalho” e confirme. Abra o Watch pelo novo ícone.'],
  iOS: ['Adicione o Watch à Tela de Início', 'Abra a página inicial do Watch no Safari e toque em Compartilhar (quadrado com seta para cima). Se necessário, abra o menu … primeiro.', 'Escolha “Adicionar à Tela de Início”. Se aparecer “Abrir como App da Web”, ative essa opção.', 'Dê o nome MyTV e toque em “Adicionar”. Use o ícone na Tela de Início para assistir.'],
  macOS: ['Coloque o Watch no Dock', 'No macOS Sonoma 14 ou posterior, abra a página inicial do Watch no Safari.', 'No menu Arquivo, escolha “Adicionar ao Dock”.', 'Digite MyTV e clique em “Adicionar”. Abra pelo ícone no Dock.'],
  Windows: ['Fixe o Watch na barra de tarefas', 'Abra a página inicial do Watch no Microsoft Edge. Clique em … → Mais ferramentas → Aplicativos.', 'Escolha “Instalar este site como um aplicativo” e confirme a instalação.', 'Com o Watch aberto, clique com o botão direito no ícone da barra de tarefas e escolha “Fixar na barra de tarefas”.'],
  Linux: ['Crie um atalho para o Watch', 'Abra a página inicial do Watch no Chrome.', 'Clique em ⋮ → Transmitir, salvar e compartilhar → Criar atalho.', 'Digite MyTV e clique em “Criar”.']
}

function Tutorial() {
  const devices = [
    ['tv','Televisão',['Android TV','Smart TV com Android TV']],
    ['computer','Computador',['Windows','macOS','Linux']],
    ['phone','Telefone',['Android','iOS']]
  ]
  const [device, select] = useState(null)
  const [os, choose] = useState('')
  const [release, setRelease] = useState(null)
  useEffect(() => {
    if (device?.[0] !== 'tv') return
    const ctrl = new AbortController()
    fetch(API_BASE + '/site_updates.php',{signal:ctrl.signal,cache:'no-store'})
      .then(r => r.json()).then(data => setRelease(data.updates?.[0] || {}))
      .catch(() => { if (!ctrl.signal.aborted) setRelease({}) })
    return () => ctrl.abort()
  },[device])
  return <main className="guide wizard">
    <p className="eyebrow">TUTORIAL MYTV</p><h1>Onde você vai assistir?</h1>
    <div className="choices">{devices.map(item => <button key={item[0]} aria-pressed={device?.[0]===item[0]} onClick={() => {select(item); choose('')}}>
      <DeviceIcon type={item[0]} />{item[1]}</button>)}</div>
    {device && <><h2>Qual é o sistema do aparelho?</h2>
      <div className="choices">{device[2].map(label => <button key={label} aria-pressed={os===label} onClick={() => choose(label)}>{label}</button>)}</div></>}
    {os && <section className="release" aria-live="polite"><p className="eyebrow">{os}</p>
      {device[0]==='tv' ? <>
        <h2>Instale a MyTV na televisão</h2>
        <p>O APK é exclusivo para Android TV. Escolha uma das opções abaixo.</p>
        <div className="choices"><div><b>Pelo Downloader</b><p>Abra o Downloader na TV, digite o código e confirme.</p>
          <strong>{release ? release.downloader_code || 'Código indisponível' : 'Buscando código…'}</strong></div>
          <div><b>Pelo site</b><p>Abra esta página no navegador da TV.</p>
          {/^https?:\/\//i.test(release?.link_download) ? <a className="primary" href={release.link_download}>Baixar APK {release.versao}</a> : <a href="/baixar/">Ver download</a>}</div></div>
        <ol><li>Abra o APK baixado. Se o Android solicitar, permita a instalação pelo navegador ou Downloader. Selecione Instalar e desative a permissão depois.</li>
        <li>Abra a MyTV na TV. No primeiro acesso, o app gera um ID. Anote o número em Configurações.</li>
        <li>Nos outros dispositivos, abra o Watch com esse mesmo ID. Complete o cadastro ou informe a senha quando solicitado.</li></ol>
      </> : <>
        <h2>Assista pelo navegador</h2>
        <ol><li>Abra o Watch em {os}. Se já tiver o ID da televisão, entre com ele ou com o e-mail cadastrado.</li>
        <li>Para começar do zero, escolha “Criar ID grátis”. Informe nome completo, e-mail, telefone, CPF e senha.</li>
        <li>Digite o código recebido por e-mail. Seu ID será exibido e o teste de 24 horas começará na confirmação.</li>
        <li>Depois do teste, acesse Minha conta para escolher o plano e recarregar por PIX.</li></ol>
        <div className="watch-shortcut">
          <MyTVIcon labeled />
          <div><h2>{shortcuts[os][0]}</h2>
          <ol>{shortcuts[os].slice(1).map(step => <li key={step}>{step}</li>)}</ol></div>
        </div>
      </>}
      <div className="choices"><a className="primary" href="https://watch.mytvapp.com.br" onClick={openWatch}>Acessar o Watch →</a>
      {device[0]!=='tv' && <a href="/teste/">Criar ID grátis</a>}<a href="/minha-conta/#recarregar">Recarregar</a></div>
    </section>}
  </main>
}

function validCpf(value) {
  const digits = value.replace(/\D/g,'')
  if (digits.length !== 11 || new Set(digits).size === 1) return false
  return [9,10].every(n => {
    const sum = [...digits.slice(0,n)].reduce((s,d,i) => s+Number(d)*(n+1-i),0)
    return (sum*10%11)%10 === Number(digits[n])
  })
}

function Trial() {
  const [data,setData] = useState({name:'',email:'',phone:'',cpf:'',password:''})
  const [challenge,setChallenge] = useState('')
  const [code,setCode] = useState('')
  const [id,setId] = useState('')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const submit = async event => {
    event.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try {
      const name = data.name.trim().replace(/\s+/g,' ').replace(/(^| )\p{L}/gu,s=>s.toLocaleUpperCase('pt-BR'))
      if (!/^\p{Lu}\p{L}+(?: \p{Lu}\p{L}*)+$/u.test(name)) throw Error('Informe nome e sobrenome usando apenas letras e espaços.')
      if (!validCpf(data.cpf)) throw Error('Confira os números do CPF.')
      if (!/^(55)?[1-9]\d[2-9]\d{7,8}$/.test(data.phone.replace(/\D/g,''))) throw Error('Informe o telefone com DDD.')
      let device = localStorage.getItem('mytv_trial_device')
      if (!device) {
        device = Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
        localStorage.setItem('mytv_trial_device',device)
      }
      const result = await siteAccount(challenge ? 'trial_verify' : 'trial_send',{...data,name,device,challenge,code})
      if (!challenge) setChallenge(result.challenge)
      else {
        localStorage.setItem('mytv_site_token',result.token)
        setData({}); setId(result.id)
      }
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  return <main className="guide wizard"><p className="eyebrow">MYTV WATCH</p>
    {id ? <section className="release"><h1>Seu ID é {id}</h1><p>Guarde esse número. Seu teste de 24 horas já começou.</p>
      <a className="primary" href="https://watch.mytvapp.com.br" onClick={openWatch}>Assistir agora →</a> <a href="/minha-conta/">Minha conta</a></section> :
    <form className="checkout-card" onSubmit={submit}>
      <h2>{challenge ? 'Confirme seu e-mail' : 'Criar ID grátis'}</h2>
      {challenge ? <>
        <label>Digite o código enviado para {data.email}. Ele vale por 10 minutos.
          <input required inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value)} /></label>
        <button type="button" className="link-action" disabled={busy} onClick={()=>{setChallenge('');setCode('');setError('')}}>Editar dados ou solicitar novo código</button>
      </> : <>
        <p>Um teste de 24 horas por pessoa, navegador e rede. Usamos identificadores protegidos do CPF, IP e navegador para evitar testes repetidos. <a href="/privacidade/" target="_blank" rel="noreferrer">Privacidade</a></p>
        {Object.entries({name:'Nome completo',email:'E-mail',phone:'Telefone com DDD',cpf:'CPF',password:'Senha de pelo menos 8 caracteres'}).map(([key,label])=>
          <label key={key}>{label}<input required disabled={busy} type={({phone:'tel',email:'email',password:'password'})[key]||'text'}
            minLength={key==='password'?8:undefined} maxLength={key==='password'?72:190}
            autoComplete={key==='password'?'new-password':key==='phone'?'tel':key==='cpf'?'off':key}
            value={data[key]} onChange={e=>setData({...data,[key]:key==='cpf'?e.target.value.replace(/\D/g,'').slice(0,11):e.target.value})}/></label>)}
      </>}
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>{busy?'Aguarde…':challenge?'Confirmar e criar ID':'Enviar código por e-mail'}</button>
      <a href="/minha-conta/">Já tenho uma conta</a>
    </form>}
  </main>
}

function Brand() {
  const branding = useBranding()
  const src = versionedAsset(branding.logo_url || defaultBranding.logo_url, branding.cache_bust)
  return <a className="brand" href="/" aria-label={branding.app_name || 'MyTV'}><img src={src} alt={branding.app_name || 'MyTV'} /></a>
}

function Header({ portal, setPortal }) {

  return <header className="topbar"><Brand /><nav aria-label="Principal">
    <a href="/#recursos">Recursos</a><a href="/#esportes">Esportes</a><a href="/#planos">Planos</a>
    <a href="/tutorial">Tutorial</a><a href="/baixar/">Baixar</a><a href="/minha-conta/#recarregar">Recarregar</a>
  </nav><div className="topbar-actions"><a className="watch-link" href="https://watch.mytvapp.com.br" onClick={openWatch}>▶ Assistir</a><button className="outline" onClick={() => setPortal(!portal)}>{portal ? 'Voltar ao site' : 'Minha conta'} <span>↗</span></button></div></header>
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
    else if (android) setHint('Abra o Watch no Chrome e adicione um atalho à tela inicial.')
  }, [])
  return <div className="watch-access">
    <div><small>DISPONÍVEL PARA VOCÊ</small><div className="device-groups">
      <section><h3><DeviceIcon type="tv" />TV</h3><div><span><DeviceIcon type="tv" small />TV Android</span><span><DeviceIcon type="tv" small />TV Smart</span><span><DeviceIcon type="tv" small />TV Box</span></div></section>
      <section><h3><DeviceIcon type="phone" />Celular</h3><div><span>🤖 Android</span><span> iPhone / iPad</span></div></section>
      <section><h3><DeviceIcon type="computer" />Computador</h3><div><span>⊞ Windows</span><span> macOS</span><span>♧ Linux</span></div></section>
    </div></div><div className="watch-access-action"><a className="watch-primary" href="https://watch.mytvapp.com.br" onClick={openWatch}>Assistir no Watch</a><p>{hint}</p></div></div>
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
  const [channels, setChannels] = useState([])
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
    return <main className="browse-page"><p className="eyebrow">TV AO VIVO</p><h1>Escolha um canal<br />e aproveite a MyTV.</h1><div className="browse-tabs">{categories.map(category => <button className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)} key={category}>{category}</button>)}</div><div className="public-channel-grid">{visible.map(channel => <button className="public-channel" onClick={goPlans} key={channel.id}><ChannelLogo channel={channel} /></button>)}</div><section id="planos" className="plans section"><PlanGrid plans={officialPlans} onChoose={goPlans} /></section></main>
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
  const [events, setEvents] = useState([])
  const [agendaStatus, setAgendaStatus] = useState('Buscando eventos…')
  const [category, setCategory] = useState('Todos')

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API_BASE}/get_sports.php`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('agenda indisponível')))
      .then(payload => {
        if (!Array.isArray(payload)) throw new Error()
        setAgendaStatus('Nenhum evento disponível no momento.')
        setEvents(payload.map(event => ({
          id: event.id, isLive: event.isLive, timeStr: event.timeStr,
          sportCategory: publicLabel(event.sportCategory) || 'Outros',
          leagueName: publicLabel(event.leagueName),
          homeTeam: publicLabel(event.homeTeam), awayTeam: publicLabel(event.awayTeam),
          homeBadgeUrl: event.homeBadgeUrl, awayBadgeUrl: event.awayBadgeUrl
        })))
      })
      .catch(() => { if (!controller.signal.aborted) setAgendaStatus('Não foi possível carregar a agenda.') })
    return () => controller.abort()
  }, [])

  const categories = useMemo(() => ['Todos', ...new Set(events.map(event => event.sportCategory || 'Outros'))], [events])
  const visible = category === 'Todos' ? events : events.filter(event => (event.sportCategory || 'Outros') === category)

  return <section id="esportes" className="sports section sports-agenda"><div className="sports-top"><div><p className="eyebrow">AGENDA MYTV</p><h2>Esportes ao vivo.<br /><em>Do seu jeito.</em></h2><p className="sports-intro">Acompanhe os eventos disponíveis hoje e assista pelo aplicativo MyTV.</p></div><button className="outline" onClick={goToPlans}>Assinar para assistir <span>→</span></button></div><div className="sport-filters">{categories.map(item => <button key={item} aria-pressed={item === category} className={item === category ? 'active' : ''} onClick={() => setCategory(item)}><SportIcon name={item} /> {item}</button>)}</div>{!events.length && <p role="status">{agendaStatus}</p>}<div className="live-events">{visible.slice(0, 6).map(event => <article className="live-event" key={event.id || `${event.homeTeam}-${event.awayTeam}`}><div className="event-top"><span className={event.isLive ? 'live-pill' : 'time-pill'}>{event.isLive ? '● AO VIVO' : event.timeStr || 'HOJE'}</span><small>{event.leagueName || event.sportCategory || 'Esportes'}</small></div><div className="event-teams"><div>{event.homeBadgeUrl ? <img src={event.homeBadgeUrl} alt="" /> : <span className="team-placeholder">{(event.homeTeam || '?').slice(0, 1)}</span>}<b>{event.homeTeam || 'A confirmar'}</b></div><strong>×</strong><div>{event.awayBadgeUrl ? <img src={event.awayBadgeUrl} alt="" /> : <span className="team-placeholder">{(event.awayTeam || '?').slice(0, 1)}</span>}<b>{event.awayTeam || 'A confirmar'}</b></div></div><footer><span>{event.sportCategory}</span><button onClick={goToPlans}>Assistir →</button></footer></article>)}</div></section>
}

function ChannelWall() {
  const [channels, setChannels] = useState([])
  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API_BASE}/site_channels.php`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('canais indisponíveis')))
      .then(payload => { if (Array.isArray(payload.channels) && payload.channels.length) setChannels(payload.channels) })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  const catalog = useMemo(() => {
    const items = channels.filter(channel => channel.poster?.trim())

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
  return <section className="channel-wall-section"><div className="channel-wall-heading"><p className="eyebrow">CANAIS QUE VOCÊ GOSTA</p><h2>Uma TV que nunca<br />fica parada.</h2><p>Conheça os canais disponíveis na MyTV.</p></div><div className="channel-wall" aria-label="Canais disponíveis na MyTV">{rows.map((row, index) => <div className={`channel-track row-${index + 1}`} key={index}>{[...row, ...row].map((channel, itemIndex) => <div className="channel-tile" key={`${channel.id}-${itemIndex}`}><ChannelLogo channel={channel} /></div>)}</div>)}</div><button className="primary wall-cta" onClick={goToPlans}>Conhecer a MyTV <span>→</span></button></section>
}

const legalContent = {
  termos: { eyebrow: 'TERMOS DE USO', title: 'Tudo claro para você assistir com tranquilidade.', intro: 'Estes termos explicam como usar a MyTV e manter a sua conta segura.', sections: [['Uso da conta', 'A conta é pessoal. Mantenha seu ID e sua senha protegidos e não compartilhe o acesso com terceiros.'], ['Assinaturas e pagamentos', 'A ativação ou renovação ocorre após a confirmação do pagamento. Planos, valores e prazos exibidos na área de assinatura são os válidos no momento da compra.'], ['Disponibilidade', 'A programação e o catálogo podem variar de acordo com disponibilidade técnica, regional e atualizações das fontes de conteúdo.'], ['Suporte', 'Caso precise de ajuda, use os canais oficiais de suporte informados nesta página.']] },
  privacidade: { eyebrow: 'PRIVACIDADE', title: 'Seus dados tratados com responsabilidade.', intro: 'A MyTV utiliza somente as informações necessárias para manter sua conta, atendimento e pagamento.', sections: [['Teste grátis', 'Para limitar o teste a uma utilização, registramos identificadores protegidos do CPF, e-mail, telefone, IP público, navegador e dispositivo. O CPF do teste é validado por cálculo local. Os registros de tentativas pendentes são removidos após 24 horas na próxima solicitação. Os identificadores de testes ativados ficam registrados para evitar repetição. O Resend processa o e-mail de confirmação.'], ['Dados que usamos', 'Podemos tratar nome, e-mail, telefone, identificador do dispositivo e dados de assinatura para oferecer acesso e suporte.'], ['Segurança', 'Aplicamos controles de acesso e medidas técnicas para proteger informações da conta. Nunca peça nem compartilhe sua senha em canais não oficiais.'], ['Comunicações', 'Podemos enviar mensagens essenciais sobre sua conta, pagamentos e atendimento.'], ['Seus direitos', 'Você pode solicitar atualização dos seus dados pelos canais oficiais de suporte.']] },
  suporte: { eyebrow: 'SUPORTE MYTV', title: 'Estamos aqui para ajudar.', intro: 'Confira os passos rápidos antes de falar com a equipe.', sections: [['Acesso à conta', 'Tenha em mãos o ID exibido no aplicativo. Pelo portal você pode criar a senha, completar seus dados e renovar o plano.'], ['Problemas para assistir', 'Verifique a conexão, reinicie o aplicativo e tente novamente. Se persistir, informe o canal ou título, horário e seu ID ao suporte.'], ['Pagamentos', 'Após a confirmação do PIX, a assinatura é atualizada automaticamente. Guarde o comprovante até a liberação.'], ['Atendimento', 'Use o canal de suporte informado pelo seu revendedor ou pela equipe MyTV.']] }
}

function SiteFooter({ onOpenPage }) {
  const open = (page) => (event) => { event.preventDefault(); onOpenPage(page) }
  return <footer className="site-footer"><div className="footer-brand"><Brand /><p>TV ao vivo, filmes, séries e esportes em uma experiência feita para você.</p><a className="footer-watch" href="https://watch.mytvapp.com.br" onClick={openWatch}>▶ Assistir no Watch</a></div><div><h3>MyTV</h3><a href="/#recursos">Recursos</a><a href="/#esportes">Esportes</a><a href="/#planos">Planos</a><a href="/atualizacoes">Atualizações</a></div><div><h3>Atendimento</h3><a href="/suporte" onClick={open('suporte')}>Suporte</a><a href="https://wa.me/5518981986749"><WhatsApp />WhatsApp</a><a href="/minha-conta">Minha conta</a><a href="/tutorial">Tutorial</a></div><div><h3>Legal</h3><a href="/termos" onClick={open('termos')}>Termos de uso</a><a href="/privacidade" onClick={open('privacidade')}>Privacidade</a></div><div className="footer-bottom"><p>© {new Date().getFullYear()} MyTV. Todos os direitos reservados.</p><p><a href="#root">Voltar ao topo ↑</a></p></div></footer>
}

function LegalPage({ page, onBack }) {
  const content = legalContent[page] || legalContent.termos
  return <main className="legal-page"><section><button className="legal-back" onClick={onBack}>← Voltar para a MyTV</button><p className="eyebrow">{content.eyebrow}</p><h1>{content.title}</h1><p className="legal-intro">{content.intro}</p><div className="legal-card">{content.sections.map(([title, text]) => <article key={title}><h2>{title}</h2><p>{text}</p></article>)}</div></section></main>
}

function Landing({ setPortal, officialPlans, onChoosePlan, onOpenPage }) {
  const [browse, setBrowse] = useState('')
  useEffect(() => {
    const showSection = () => {
      if (!['#planos', '#esportes', '#recursos'].includes(location.hash)) return
      setBrowse('')
      requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
    }
    showSection()
    window.addEventListener('hashchange', showSection)
    return () => window.removeEventListener('hashchange', showSection)
  }, [])
  if (browse) return <><BrowsePage kind={browse} onBack={() => setBrowse('')} officialPlans={officialPlans} /><SiteFooter onOpenPage={onOpenPage} /></>
  return <><section className="hero"><div className="hero-copy"><p className="eyebrow">MYTV · DO SEU JEITO</p><h1>Uma TV completa.<br /><em>Uma experiência só sua.</em></h1><p className="lead">Canais ao vivo, filmes, séries e esportes em uma experiência rápida, elegante e feita para a sua TV.</p><div className="hero-actions"><button className="primary" onClick={() => location.assign('/tutorial/')}>Começar agora <span>→</span></button><a className="watch-hero" href="https://watch.mytvapp.com.br" onClick={openWatch}>▶ Assistir</a><button className="text-button" onClick={() => document.querySelector('#recursos').scrollIntoView({ behavior: 'smooth' })}>Conheça a MyTV <span>↓</span></button></div><WatchAccess /><div className="trust"><span>✦</span><p><b>Feito para TV</b><small>Experiência pensada para o controle remoto.</small></p></div></div><div className="hero-visual"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><LiveMock /></div></section>
  <section id="recursos" className="features section"><div className="section-heading"><p className="eyebrow">TUDO EM UM SÓ LUGAR</p><h2>Mais conteúdo.<br />Menos complicação.</h2><p>A MyTV organiza tudo que você gosta em uma navegação simples e rápida.</p></div><FeatureCards onOpen={kind => { history.replaceState({}, '', '/'); setBrowse(kind) }} /></section>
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

function AccountPanel({ account, step, navigate, logout, children }) {
  const [message, setMessage] = useState('')
  const [banner, setBanner] = useState(true)
  const dialog = useRef(null)
  const name = account.name?.trim() || 'Cliente MyTV'
  const expiry = String(account.expires_at || '').slice(0,10).split('-').reverse().join('/')
  const support = () => dialog.current.showModal()
  const links = [
    ['dashboard','Visão geral','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
    ['profile','Meu perfil','M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 7 0 0 1 16 0'],
    ['plans','Recarregar','M3 5h18v14H3zM3 10h18M6 15h4'],
    ['/baixar/','Baixar para Android TV','M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5'],
    ['/tutorial/','Como instalar','M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15'],
    ['help','Suporte','M3 15v-4a9 9 0 0 1 18 0v6a4 4 0 0 1-4 4h-5M3 12h4v6H3zM21 12h-4v6h4z']
  ]
  const action = ([key,label,path], card=false) => {
    const Tag = key.startsWith('/') ? 'a' : 'button'
    return <Tag key={key} href={Tag === 'a' ? key : undefined}
      onClick={Tag === 'a' ? undefined : key === 'help' ? support : () => navigate(key)}
      aria-current={!card && key === step ? 'page' : undefined}>
      {key === "help" ? <WhatsApp /> : <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={path}/></svg>}
      {label}
    </Tag>
  }
  return <main className="member">
    <aside>
      <div className="identity"><b>{name[0].toUpperCase()}</b><div>{name}<small>ID {account.id}</small></div></div>
      <nav aria-label="Área do cliente">{links.map(link => action(link))}<button onClick={logout}>Sair da conta</button></nav>
    </aside>
    <div className="member-body">
      {banner && <div className="help-strip"><div><b>Precisa de ajuda?</b><small>Fale com a equipe MyTV pelo WhatsApp.</small></div>
        <button onClick={support}><WhatsApp />Falar no WhatsApp</button><button aria-label="Dispensar aviso" onClick={() => setBanner(false)}>×</button>
      </div>}
      {step === 'dashboard' && <>
        <h1>Olá, {name.split(' ')[0]}!</h1><p>Confira seu acesso e gerencie sua assinatura.</p>
        <section className="subscription"><div><strong>{account.can_watch ? 'Acesso ativo' : 'Acesso indisponível'}</strong>
          <h2>{expiry ? 'Vencimento em ' + expiry : 'Minha assinatura'}</h2></div>
          <button className="primary" onClick={() => navigate('plans')}>Renovar plano →</button>
        </section>
        <div className="shortcuts">{[4,1,3,5].map(i => action(links[i], true))}</div>
      </>}
      {step === 'profile' && <><h1>Meu perfil</h1><dl>{[['Nome completo',name],['ID MyTV',account.id],['E-mail',account.email],['Telefone',account.phone]].map(([label,value]) =>
        <div key={label}><dt>{label}</dt><dd>{value || 'Não informado'}</dd></div>)}</dl>
        <button className="outline" onClick={support}>Solicitar alteração de dados</button></>}
      {children}
    </div>
    <dialog ref={dialog} aria-labelledby="help-title">
      <h2 id="help-title">Suporte MyTV</h2><p>+55 18 98198-6749</p>
      <label>Como podemos ajudar?<textarea maxLength={600} value={message} onChange={e => setMessage(e.target.value)} placeholder="Descreva sua dúvida" /></label>
      <p>O WhatsApp abrirá com seu ID MyTV e a mensagem para você revisar e enviar.</p>
      <button className="primary" disabled={!message.trim()} onClick={() => window.open('https://wa.me/5518981986749?text=' + encodeURIComponent('Olá, meu ID MyTV é ' + account.id + '. ' + message.trim()), '_blank', 'noopener,noreferrer')}><WhatsApp />Abrir WhatsApp</button>
      <button className="outline" onClick={() => dialog.current.close()}>Fechar</button>
    </dialog>
  </main>
}

function Portal({ setPortal, officialPlans, selectedPlan, onChoosePlan }) {
  const [step, setStep] = useState('id')
  const [accountId, setAccountId] = useState('')
  const [password, setPassword] = useState('')
  const [profile, setProfile] = useState({ name: '', email: '', phone: '', password: '' })
  const [newProfile, setNewProfile] = useState({ name: '', email: '', phone: '', cpf: '', password: '' })
  const [cpf, setCpf] = useState('')
  const [token, setToken] = useState(() => localStorage.getItem('mytv_site_token') || '')
  const [account, setAccount] = useState(null)
  const [payment, setPayment] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const plan = selectedPlan || officialPlans.find(item => item.featured) || officialPlans[0]

  const run = async (task) => { setLoading(true); setError(''); try { await task() } catch (err) { setError(err.message) } finally { setLoading(false) } }
  const saveToken = (value) => { localStorage.setItem('mytv_site_token', value); setToken(value) }
  const continueAfterAuth = async (value) => {
    saveToken(value)
    const response = await siteAccount('me', {}, value)
    setAccount(response.account)
    setPassword('')
    setStep(entryStep(response.account))
  }
  const entryStep = user => selectedPlan?.id ? 'payment' :
    (!user.can_watch || location.hash === '#recarregar' || location.pathname.startsWith('/recarregar')) ? 'plans' : 'dashboard'
  useEffect(() => {
    if (!token) return
    let cancelled = false
    run(async () => {
      const response = await siteAccount('me', {}, token)
      if (!cancelled) { setAccount(response.account); setStep(entryStep(response.account)) }
    })
    return () => { cancelled = true }
  }, [])
  useEffect(() => {
    const recharge = () => { if (account && location.hash === '#recarregar') setStep('plans') }
    window.addEventListener('hashchange', recharge)
    return () => window.removeEventListener('hashchange', recharge)
  }, [account])
  useEffect(() => {
    if (step !== 'pix' || !token) return undefined
    let cancelled = false
    const checkPayment = async () => {
      try {
        const { account: updated } = await siteAccount('me', {}, token)
        if (cancelled || !updated.can_watch) return
        if (account?.can_watch && updated.expires_at === account.expires_at) return
        setAccount(updated)
        setPayment(null)
        setStep('dashboard')
        setError('Seu acesso foi atualizado.')
      } catch {}
    }
    checkPayment(); const timer = window.setInterval(checkPayment, 10000)
    return () => { cancelled = true; window.clearInterval(timer) }
  }, [step, token])

  const byEmail = accountId.includes('@')
  const [hasPassword, setHasPassword] = useState(false)
  const lookup = () => run(async () => {
    const response = await siteAccount('lookup', { account_id: accountId })
    setHasPassword(response.has_password)
    if (response.needs_completion) {
      setProfile({ name: '', phone: '', email: byEmail ? accountId : '', password: '' })
      setStep('complete')
    } else if (byEmail) await authenticate()
    else setStep('login')
  })
  const complete = () => run(async () => {
    const response = await siteAccount('complete_profile', { account_id: accountId, ...profile, current_password: password })
    await continueAfterAuth(response.token)
  })
  const authenticate = async () => {
    const response = await siteAccount('login', { account_id: accountId, password })
    await continueAfterAuth(response.token)
  }
  const login = () => run(authenticate)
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

  const content = <>
    {error && <div className={error === 'Código PIX copiado.' ? 'checkout-notice success' : 'checkout-notice'}>{error}</div>}
    {step === 'id' && <form className="checkout-card" onSubmit={event => {
      event.preventDefault()
      if (!loading) lookup()
    }}>
      <p className="eyebrow">MINHA CONTA</p><h1>Entre na MyTV.</h1>
      <p>Use seu e-mail ou o ID disponível nas configurações do aplicativo.</p>
      <label>ID MyTV ou e-mail<input required autoComplete="username" autoCapitalize="none" spellCheck={false}
        type={byEmail ? 'email' : 'text'} pattern={byEmail ? undefined : '#?[0-9]+'}
        value={accountId} onChange={event => { setAccountId(event.target.value.trim()); setPassword('') }}
        placeholder="ID ou e-mail" disabled={loading} /></label>
      {byEmail && <label>Senha<input required type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} /></label>}
      <button className="primary" disabled={loading}>{loading ? 'Verificando…' : byEmail ? 'Entrar' : 'Continuar'} <span>→</span></button>
      <button type="button" className="link-action" onClick={() => setStep('signup')}>Criar uma conta</button>
    </form>}
    {step === 'signup' && <section className="checkout-card"><p className="eyebrow">CRIAR ASSINATURA</p><h1>Escolha um plano e faça seu cadastro.</h1><p>Assim que o PIX for confirmado, sua conta será ativada e o seu ID MyTV será gerado.</p><div className="checkout-fields"><label>Nome completo<input value={newProfile.name} onChange={event => setNewProfile({ ...newProfile, name: event.target.value })} autoComplete="name" /></label><label>E-mail<input type="email" value={newProfile.email} onChange={event => setNewProfile({ ...newProfile, email: event.target.value })} autoComplete="email" /></label><label>Telefone com DDD<input value={newProfile.phone} onChange={event => setNewProfile({ ...newProfile, phone: event.target.value })} inputMode="tel" autoComplete="tel" /></label><label>CPF do pagador<input value={newProfile.cpf} onChange={event => setNewProfile({ ...newProfile, cpf: event.target.value })} inputMode="numeric" /></label><label>Crie uma senha<input type="password" value={newProfile.password} onChange={event => setNewProfile({ ...newProfile, password: event.target.value })} autoComplete="new-password" /></label></div><div className="checkout-plan-picker">{officialPlans.map(item => <button key={item.id || item.name} className={plan?.id === item.id ? 'selected' : ''} onClick={() => onChoosePlan(item)}><b>{item.name}</b><span>R$ {item.price}</span></button>)}</div><button className="primary" disabled={loading} onClick={startSubscription}>{loading ? 'Gerando PIX…' : 'Gerar PIX'} <span>→</span></button><button className="link-action" onClick={() => setStep('id')}>Já tenho ID</button></section>}
    {step === 'login' && <section className="checkout-card"><p className="eyebrow">BEM-VINDO DE VOLTA</p><h1>Digite sua senha.</h1><p>Conta MyTV #{accountId}</p><label>Senha<input type="password" value={password} onChange={event => setPassword(event.target.value)} autoFocus /></label><button className="primary" disabled={loading} onClick={login}>{loading ? 'Entrando…' : 'Entrar e continuar'} <span>→</span></button><button className="link-action" onClick={() => setStep('id')}>Usar outro ID</button></section>}
    {step === 'complete' && <section className="checkout-card"><p className="eyebrow">COMPLETE SEU CADASTRO</p><h1>Proteja sua conta MyTV.</h1><p>Confirme seus dados para continuar.</p><div className="checkout-fields"><label>Nome completo<input value={profile.name} onChange={event => setProfile({ ...profile, name: event.target.value })} autoComplete="name" /></label><label>E-mail<input type="email" value={profile.email} onChange={event => setProfile({ ...profile, email: event.target.value })} autoComplete="email" /></label><label>Telefone com DDD<input value={profile.phone} onChange={event => setProfile({ ...profile, phone: event.target.value })} inputMode="tel" autoComplete="tel" /></label>{hasPassword ? <label>Senha atual<input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} /></label> : <label>Crie uma senha<input type="password" value={profile.password} onChange={event => setProfile({ ...profile, password: event.target.value })} autoComplete="new-password" /></label>}</div><button className="primary" disabled={loading} onClick={complete}>{loading ? 'Salvando…' : 'Salvar e continuar'} <span>→</span></button></section>}
    {step === 'plans' && <section className="checkout-card checkout-plans"><p className="eyebrow">ESCOLHA O SEU PLANO</p><h1>{account?.can_watch ? 'Recarregar minha conta' : 'Renove seu acesso'}</h1>{officialPlans.map(item => <button className={item.featured ? 'checkout-plan featured' : 'checkout-plan'} key={item.id || item.name} onClick={() => choose(item)}><span><b>{item.name}</b><small>{item.note}</small></span><strong>R$ {item.price} →</strong></button>)}</section>}
    {step === 'payment' && <section className="checkout-card"><p className="eyebrow">FORMA DE PAGAMENTO</p><h1>Finalize com PIX.</h1><div className="selected-plan"><span>PLANO SELECIONADO</span><b>{plan?.name}</b><strong>R$ {plan?.price}</strong></div><button className="payment-method selected"><span className="pix-mark">PIX</span><span><b>PIX</b><small>Liberação automática após a confirmação.</small></span><i>✓</i></button><label>CPF do pagador<input value={cpf} onChange={event => setCpf(event.target.value)} inputMode="numeric" placeholder="000.000.000-00" /></label><button className="primary" disabled={loading} onClick={createPix}>{loading ? 'Gerando PIX…' : 'Gerar PIX'} <span>→</span></button></section>}
    {step === 'pix' && <section className="checkout-card pix-result"><p className="eyebrow">PIX GERADO</p><h1>Faça o pagamento para liberar.</h1><p>Use o QR Code no seu banco ou copie o código abaixo. A assinatura é atualizada automaticamente após a confirmação.</p>{payment?.qr_code_url && <img className="pix-qr" src={payment.qr_code_url} alt="QR Code PIX" />}<textarea value={payment?.pix_code || ''} readOnly aria-label="Código copia e cola PIX" /><button className="outline copy-pix" onClick={copyPix}>Copiar código PIX</button><small>Pagamento processado por {payment?.provider === 'veopag' ? 'VeoPag' : 'PixUp'}.</small></section>}
  </>
  if (account) return <AccountPanel account={account} step={step}
    navigate={next => { setStep(next); setError(''); history.replaceState({}, '', '/minha-conta/' + (next === 'plans' ? '#recarregar' : '')) }}
    logout={() => { localStorage.removeItem('mytv_site_token'); location.replace('/minha-conta/') }}>
    {content}
  </AccountPanel>
  return <main className="checkout-page"><section className="checkout-shell"><Brand />{content}
    <button className="checkout-back" onClick={() => setPortal(false)}>← Voltar ao site</button>
  </section></main>
}

function App() {
  useEffect(() => {
    const sync = () => {
      const page = location.pathname.split('/')[1]
      setPortal(['minha-conta','recarregar'].includes(page))
      setLegalPage(page === 'baixar' ? 'atualizacoes' : ['teste','tutorial','atualizacoes',...Object.keys(legalContent)].includes(page) ? page : '')
    }
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  const initialPage = location.pathname.replace(/^\/|\/$/g, '')
  const [portal, setPortal] = useState(!new URLSearchParams(location.search).has('handoff') && ['minha-conta','recarregar'].includes(initialPage))
  const [legalPage, setLegalPage] = useState(initialPage === 'baixar' ? 'atualizacoes' : ['teste','tutorial', 'atualizacoes'].includes(initialPage) || Object.prototype.hasOwnProperty.call(legalContent, initialPage) ? initialPage : '')
  const [selectedPlan, setSelectedPlan] = useState(null)
  const officialPlans = useOfficialPlans()
  useEffect(() => { const ticket = new URLSearchParams(location.search).get('handoff'); if (!ticket) return; siteAccount('consume_handoff', { ticket }).then(result => { localStorage.setItem('mytv_site_token', result.token); location.replace('/minha-conta/') }).catch(() => history.replaceState({}, '', '/')) }, [])
  const choosePlan = (plan) => { setSelectedPlan(plan); setPortal(true); setLegalPage(''); history.pushState({}, '', '/minha-conta'); window.scrollTo(0, 0) }
  const openLegalPage = (page) => { setPortal(false); setLegalPage(page); history.pushState({}, '', `/${page}`); window.scrollTo(0, 0) }
  const closeLegalPage = () => { setLegalPage(''); history.pushState({}, '', '/'); window.scrollTo(0, 0) }
  const togglePortal = (value) => { setPortal(value); setLegalPage(''); history.pushState({}, '', value ? '/minha-conta' : '/'); window.scrollTo(0, 0) }
  return <BrandingProvider><Header portal={portal} setPortal={togglePortal} />{portal ? <Portal setPortal={togglePortal} officialPlans={officialPlans} selectedPlan={selectedPlan} onChoosePlan={choosePlan} /> : legalPage ? <>{legalPage === "teste" ? <Trial /> : legalPage === "atualizacoes" ? <Updates /> : legalPage === "tutorial" ? <Tutorial /> : <LegalPage page={legalPage} onBack={closeLegalPage} />}<SiteFooter onOpenPage={openLegalPage} /></> : <Landing setPortal={togglePortal} officialPlans={officialPlans} onChoosePlan={choosePlan} onOpenPage={openLegalPage} />}</BrandingProvider>
}
createRoot(document.getElementById('root')).render(<App />)
