import { useEffect, useRef, useState, useCallback } from 'react'
import './index.css'
import './App.css'

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    if (!els.length) return
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('revealed')
            obs.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])
}

function useTilt() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width - 0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5
      el.style.setProperty('--rx', `${y * -12}deg`)
      el.style.setProperty('--ry', `${x * 12}deg`)
    }
    const onLeave = () => {
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
    }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
    }
  }, [])
  return ref
}

const DISCORD_LINK = 'https://discord.gg/qps35EfqeX'

function generateDateCode(): string {
  const d = new Date()
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = String(d.getFullYear())
  const digits = (dd + mm + yyyy).split('').map(Number)
  const filtered = digits.filter((n) => n !== 0)
  const map = ['','a','b','c','d','e','f','g','h','i']
  const letters = filtered.map((n) => map[n]).join('')
  return `${letters.slice(0,2)}-${letters.slice(2,4)}-${letters.slice(4,6)}`
}

function generateNameCode(name: string): string {
  const letters = name.toLowerCase().replace(/[^a-z]/g, '').slice(0, 3)
  if (letters.length < 3) return ''
  const nums = letters.split('').map((c) => String(c.charCodeAt(0) - 96).padStart(2, '0'))
  return nums.join('-')
}

const TEAM = [
  { name: 'Ella', role: 'Marketing, Journalism & Advisor', fun: 'Will fact-check your feelings' },
  { name: 'Kenqn', role: 'Senior Developer', fun: 'Types in vim, judges your IDE' },
  { name: 'Mav', role: 'Jr Developer', fun: 'Breaks prod on Fridays, fixes it Sunday at 2am' },
  { name: 'Banana', role: 'Developer', fun: 'Yes, that is their real name. Yes, they have heard all the jokes.' },
  { name: 'Xhunt', role: 'Community Kings Man & Advisor', fun: 'Runs the meme channel, writes manifestos at 3am' },
  { name: 'Signal*', role: 'Music, Marketing & Sound Engineer', fun: 'The asterisk is silent. The bass is not.' },
  { name: 'Cat', role: 'Marketing Animation', fun: 'Not actually a cat. We checked. Twice.' },
  { name: 'Guifi', role: 'Support Staff & Community', fun: 'Has answered the same question 847 times. Still polite.' },
  { name: 'Tuhin', role: 'Developer & Strategist', fun: 'Powered exclusively by caffeine and bad ideas that somehow work' },
]

type Step = 'intro' | 'timer' | 'name' | 'success'

function JoinGame({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<Step>('intro')
  const [time, setTime] = useState(0)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<'win' | 'lose' | null>(null)
  const [name, setName] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [shake, setShake] = useState(false)
  const [phase, setPhase] = useState<'fast' | 'slow' | 'creep'>('fast')
  const intervalRef = useRef<number>(0)
  const startRef = useRef(0)
  const dateCode = useRef(generateDateCode())
  const [fullCode, setFullCode] = useState('')

  const scheduleTick = useCallback(() => {
    const elapsed = (Date.now() - startRef.current) / 1000
    setTime(elapsed)
    let delay: number
    if (elapsed < 7.5) { setPhase('fast'); delay = 28 }
    else if (elapsed < 8.3) { setPhase('slow'); delay = 70 }
    else if (elapsed < 8.7) { setPhase('slow'); delay = 110 }
    else if (elapsed < 8.95) { setPhase('creep'); delay = 160 }
    else if (elapsed < 15) { setPhase('creep'); delay = 200 }
    else { setPhase('fast'); delay = 28 }
    if (elapsed < 20) intervalRef.current = window.setTimeout(scheduleTick, delay)
  }, [])

  const startTimer = useCallback(() => {
    setRunning(true); setResult(null); setTime(0); setPhase('fast')
    startRef.current = Date.now(); scheduleTick()
  }, [scheduleTick])

  const stopTimer = useCallback(() => {
    clearTimeout(intervalRef.current); setRunning(false)
    const elapsed = (Date.now() - startRef.current) / 1000; setTime(elapsed)
    if (elapsed >= 8.9 && elapsed <= 9.1) setResult('win')
    else { setResult('lose'); setShake(true); setTimeout(() => setShake(false), 500) }
  }, [])

  useEffect(() => () => clearTimeout(intervalRef.current), [])

  const reset = () => { clearTimeout(intervalRef.current); setTime(0); setResult(null); setRunning(false); setPhase('fast') }

  const submitName = () => {
    if (name.trim().length > 0) {
      const nc = generateNameCode(name.trim())
      setFullCode(nc ? `${dateCode.current}-${nc}` : dateCode.current)
      setSubmitted(true); setStep('success')
    }
  }

  const showMs = phase === 'slow' || phase === 'creep'
  const showSubMs = phase === 'creep'
  const formatted = result === 'win' ? '9.000' : showSubMs ? time.toFixed(3) : showMs ? time.toFixed(2) : time.toFixed(1)

  return (
    <section className="join-section">
      <div className="join-bg" />
      <div className="join-inner">
        <button className="join-close" onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M5 5l10 10M15 5l-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        {step === 'intro' && (
          <div className="join-card reveal revealed">
            <span className="join-step-label">Step 1 of 3</span>
            <h2 className="join-title">The Vault</h2>
            <p className="join-desc">Grainy is not an app you simply <em>sign up</em> for. Membership is earned. Only those with steady nerves and sharp instincts may enter.</p>
            <div className="join-rule">
              <strong>The Trial of Precision</strong>
              <p>A timer will begin counting. Your task: stop it at exactly <strong>9.00 seconds</strong>. As you approach the threshold, time will bend. Focus.</p>
            </div>
            <button className="btn btn-primary" onClick={() => setStep('timer')}>Enter the vault</button>
          </div>
        )}

        {step === 'timer' && (
          <div className={`join-card reveal revealed ${shake ? 'shake' : ''}`}>
            <span className="join-step-label">Step 2 of 3</span>
            <h2 className="join-title">Find the moment</h2>
            <div className="timer-display">
              <span className={`timer-number ${phase === 'slow' ? 'timer-slow' : ''} ${phase === 'creep' ? 'timer-creep' : ''} ${result === 'win' ? 'timer-win' : ''} ${result === 'lose' ? 'timer-lose' : ''}`}>
                {formatted}<span className="timer-suffix">s</span>
              </span>
            </div>
            <div className="timer-bar-track">
              <div className={`timer-bar-fill ${running ? 'running' : ''} ${phase === 'slow' ? 'fill-slow' : ''} ${phase === 'creep' ? 'fill-creep' : ''} ${result === 'win' ? 'win' : ''} ${result === 'lose' && time > 9.1 ? 'over' : ''} ${result === 'lose' && time < 8.9 ? 'under' : ''}`}
                style={{ width: `${Math.min((time / 12) * 100, 100)}%` }} />
              <div className={`timer-marker ${phase === 'creep' ? 'marker-glow' : ''}`} style={{ left: `${(9 / 12) * 100}%` }}>
                <span className="timer-marker-label">9</span>
              </div>
            </div>
            <div className="timer-zone-label">
              {running && phase === 'fast' && <span className="zone-dot zone-green" />}
              {running && phase === 'slow' && <span className="zone-dot zone-amber" />}
              {running && phase === 'creep' && <span className="zone-dot zone-red" />}
              {running && phase === 'fast' && 'Approaching'}
              {running && phase === 'slow' && 'Slow zone'}
              {running && phase === 'creep' && 'Precision zone'}
              {!running && result === null && 'Waiting'}
            </div>
            {!running && result === null && <button className="btn btn-primary timer-btn" onClick={startTimer}>Begin</button>}
            {running && <button className="btn btn-primary timer-btn pulse-btn" onClick={stopTimer}>STOP</button>}
            {result === 'lose' && (
              <div className="timer-feedback lose-feedback">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M8 8l8 8M16 8l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <span>Off by {Math.abs(time - 9).toFixed(3)}s. Compose yourself and try again.</span>
                <button className="btn btn-outline" onClick={reset}>Try again</button>
              </div>
            )}
            {result === 'win' && (
              <div className="timer-feedback win-feedback">
                <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2"/>
                  <path d="M10 16l4 4 8-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span className="win-text">Perfect. You have passed the trial.</span>
                <button className="btn btn-primary" onClick={() => setStep('name')}>Claim your place</button>
              </div>
            )}
          </div>
        )}

        {step === 'name' && (
          <div className="join-card reveal revealed">
            <span className="join-step-label">Final step</span>
            <h2 className="join-title">State your name</h2>
            <p className="join-desc">This is how you will be known within the co-op. Choose wisely.</p>
            <div className="name-input-wrap">
              <input className="name-input" type="text" placeholder="Your name..." value={name}
                onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submitName()} autoFocus />
            </div>
            <button className="btn btn-primary" onClick={submitName} disabled={name.trim().length === 0}>Enter the circle</button>
          </div>
        )}

        {step === 'success' && (
          <div className="join-card join-success reveal revealed">
            <div className="success-sparkles" />
            <div className="success-badge">
              <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
                <circle cx="28" cy="28" r="26" stroke="currentColor" strokeWidth="2"/>
                <path d="M20 28l6 6 10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="success-heading">
              <span className="success-salutation">Welcome,</span>
              <span className="success-name">{name.trim()}</span>
            </div>
            <p className="success-sub">You are now among the founding members of the Grainy co-op. This is not a subscription. This is belonging.</p>
            <div className="success-code-wrap">
              <span className="success-code-label">Your golden bumber</span>
              <div className="success-code">{fullCode}</div>
              <p className="success-code-note">This code is your key to the beta program. Guard it. Do not share it. Do not lose it. It will never be reissued.</p>
            </div>
            <div className="success-divider" />
            <div className="success-discord">
              <h3>The Inner Circle</h3>
              <p>All deliberation, voting, and development happens within our private chamber. Present your bumber upon entry.</p>
              <div className="discord-qr-wrap">
                <img className="discord-qr" src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(DISCORD_LINK)}`} alt="Discord QR code" width="160" height="160" />
              </div>
              <a href={DISCORD_LINK} className="btn btn-gold" target="_blank" rel="noopener noreferrer">Enter the Inner Circle</a>
              <p className="success-discord-fallback"><a href={DISCORD_LINK} target="_blank" rel="noopener noreferrer">{DISCORD_LINK}</a></p>
            </div>
            <div className="success-divider" />
            <div className="success-team-tease">
              <p>You are in good company. Meet the crew behind this madness.</p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

const BADGE_COLORS = [
  '#c8a45f', '#8b5cf6', '#06b6d4', '#f59e0b', '#ec4899',
  '#10b981', '#f97316', '#6366f1', '#14b8a6',
]

function TeamCard({ m, i }: { m: typeof TEAM[0], i: number }) {
  const [flip, setFlip] = useState(false)
  const initial = m.name.replace(/[^a-zA-Z]/g, '')[0] || '?'
  return (
    <div className="reveal team-card-wrap" onClick={() => setFlip(!flip)}>
      <div className={`team-card ${flip ? 'flipped' : ''}`}>
        <div className="team-front">
          <span className="team-badge" style={{ background: BADGE_COLORS[i % BADGE_COLORS.length] }}>{initial}</span>
          <h4 className="team-name">{m.name}</h4>
          <span className="team-role">{m.role}</span>
          <span className="team-hint mono">tap to reveal</span>
        </div>
        <div className="team-back">
          <p className="team-fun">{m.fun}</p>
          <span className="team-tap mono">tap to close</span>
        </div>
      </div>
    </div>
  )
}

function App() {
  useScrollReveal()
  const heroRef = useTilt()
  const [showJoin, setShowJoin] = useState(false)
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('grainy-dark') === 'true'
    return false
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('grainy-dark', String(dark))
  }, [dark])

  return (
    <div className="landing">
      <svg style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} aria-hidden="true">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch">
            <animate attributeName="baseFrequency" values="0.8;0.95;0.8" dur="3s" repeatCount="indefinite" />
          </feTurbulence>
          <feColorMatrix type="saturate" values="0" />
          <feBlend in="SourceGraphic" in2="result" mode="multiply" />
        </filter>
      </svg>
      <nav className="navbar">
        <div className="navbar-inner">
          <a href="#" className="nav-logo">
            <span className="nav-logo-g">G</span><span className="nav-logo-text">rainy</span>
          </a>
          <div className="nav-links">
            <a href="#about">About</a>
            <a href="#features">Features</a>
            <a href="#team">Team</a>
            <a href="#board">Board</a>
            <a href="#funding">Funding</a>
            <a href="#lore">Lore</a>
            <button className="nav-dark-btn" onClick={() => setDark(!dark)} title={dark ? 'Light mode' : 'Dark mode'}>
              {dark ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
                </svg>
              )}
            </button>
            <a href="#join" className="nav-cta" onClick={(e) => { e.preventDefault(); setShowJoin(true) }}>Join</a>
          </div>
        </div>
      </nav>

      {showJoin && <JoinGame onClose={() => setShowJoin(false)} />}

      <section className="hero" ref={heroRef}>
        <div className="hero-bg">
          <div className="hero-grid" />
          <div className="hero-glow" />
        </div>
        <div className="hero-content">
          <span className="hero-badge">Probably the least AI-infested social media on the internet</span>
          <h1 className="hero-title">
            <span className="hero-g">G</span>rainy
          </h1>
          <p className="hero-tagline">
            No AI Feeds. No Slop. No Brainrot.
          </p>
          <p className="hero-desc">
            A social network that doesn&rsquo;t treat you like a product. Owned by the people who use it.
            No corporation. No leader. No algorithm feeding you garbage.
          </p>
          <div className="hero-actions">
            <a href="#lore" className="btn btn-primary">Read the story</a>
            <button className="btn btn-outline" onClick={() => setShowJoin(true)}>Join the co-op</button>
          </div>
        </div>
        <div className="hero-scroll">
          <span className="hero-scroll-dot" />
        </div>
      </section>

      <section id="about" className="section">
        <div className="section-inner">
          <div className="reveal">
            <h2 className="section-label">About</h2>
            <h3 className="section-title">Going against the grain</h3>
          </div>
          <div className="about-content">
            <div className="reveal about-text">
              <p><strong>Grainy</strong> is a new kind of social media, owned by the masses, for the masses. <strong>No Corporation, No Leader.</strong> We are eliminating addictive algorithmic feeds entirely. Your feed shows what your friends share, nothing more, nothing less. No AI-curated scroll, no engagement hacks, no brainrot.</p>
              <p>As once members of a project called <strong>Breader</strong>, we discovered that the founder, <strong>Beetroot</strong>, had been using GenAI to build Breader as well as using people&rsquo;s volunteering as a way for him to design the app as a &ldquo;co-op&rdquo; when it is not structured as one. While advertising the app as a co-op, the app development structure was the opposite of that.</p>
              <p>We do not disclose the real names of the individuals involved. We refer to them as <strong>Beetroot</strong> and the project as <strong>Breader</strong> to protect identities while telling the truth about what happened.</p>
              <p>Beetroot wanted to have final authoritative say of everything that got added to the app, but that is not a co-op or how it works, and he knows it. When a developer discussed red flags in the code and wanting to protect its users, they were martyred by Beetroot and alienated to look as &ldquo;immature&rdquo; and &ldquo;not understanding teamwork.&rdquo; Beetroot did not provide to the hundreds of people an opportunity to vote on what could be added to the app and what could not, but he would secretly remove the codes he did not like, even though he &ldquo;understood&rdquo; how long developing code and an app actually take.</p>
              <p>We are interested in the people at Grainy. We are not interested in the profits that we could make, but interested in providing a social media that is not trying to shove AI down your throat. We are focused on getting rid of the addictive feed scrolling and instead providing feeds that only show your friends and nothing more.</p>
              <p>We respect each and everyone of you and your privacy, so we are making sure your information is protected on the app, but also not stored someplace unsafe and where others can have access.</p>
            </div>
            <div className="reveal about-stats">
              <div className="stat-card">
                <span className="stat-num">01</span>
                <h4>No Corporation</h4>
                <p>Owned by the community, not shareholders.</p>
              </div>
              <div className="stat-card">
                <span className="stat-num">02</span>
                <h4>No Leader</h4>
                <p>Every voice carries equal weight.</p>
              </div>
              <div className="stat-card">
                <span className="stat-num">03</span>
                <h4>No AI Feeds</h4>
                <p>Just your friends, nothing else.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="section section-alt">
        <div className="section-inner">
          <div className="reveal">
            <h2 className="section-label">Features</h2>
            <h3 className="section-title">Built for people, not engagement</h3>
          </div>
          <div className="feats-grid">
            <div className="reveal feat-card-tilt"><div className="feat-card"><div className="feat-icon"><div className="feat-icon-shape shape-friends" /></div><h4>Friend-Only Feeds</h4><p>No algorithmic scrolling. See only what your friends share. No AI curation, no infinite scroll designed to keep you hooked.</p></div></div>
            <div className="reveal feat-card-tilt"><div className="feat-card"><div className="feat-icon"><div className="feat-icon-shape shape-privacy" /></div><h4>Privacy First</h4><p>Your data is protected and never stored in unsafe places. No selling, no spying, no surveillance. Your information belongs to you.</p></div></div>
            <div className="reveal feat-card-tilt"><div className="feat-card"><div className="feat-icon"><div className="feat-icon-shape shape-community" /></div><h4>Community Owned</h4><p>A real co-op where every member has a vote and a voice. No single person in charge. Decisions are made together.</p></div></div>
            <div className="reveal feat-card-tilt"><div className="feat-card"><div className="feat-icon"><div className="feat-icon-shape shape-noads" /></div><h4>No Ads From Corporations</h4><p>Only ads from your friends. Support what they are doing, not some faceless business trying to extract your attention.</p></div></div>
            <div className="reveal feat-card-tilt"><div className="feat-card"><div className="feat-icon"><div className="feat-icon-shape shape-customize" /></div><h4>Deep Customization</h4><p>Make your profile yours. Extra options for subscribers voted on by the community. Your space, your rules.</p></div></div>
            <div className="reveal feat-card-tilt"><div className="feat-card"><div className="feat-icon"><div className="feat-icon-shape shape-badge" /></div><h4>Founders Badge</h4><p>Subscribe during the first year and get a permanent founders subscriber badge that recognizes your early support forever.</p></div></div>
          </div>
        </div>
      </section>

      <section id="team" className="section">
        <div className="section-inner">
          <div className="reveal">
            <h2 className="section-label">Team</h2>
            <h3 className="section-title">The beautiful disasters behind Grainy</h3>
          </div>
          <div className="team-grid">
            {TEAM.map((m, i) => <TeamCard key={m.name} m={m} i={i} />)}
          </div>
        </div>
      </section>

      <section id="board" className="section section-alt">
        <div className="section-inner">
          <div className="reveal">
            <h2 className="section-label">Governance</h2>
            <h3 className="section-title">Equal rights for every funder</h3>
          </div>
          <div className="reveal board-text">
            <p><strong>Every single person who funds Grainy has equal rights.</strong> No tiers, no special treatment based on how much you give. Whether you back us on Kickstarter, subscribe on Patreon, or support us on Substack, your voice carries the same weight.</p>
            <p>Our board is elected by the community, for the community. Every funder gets an equal vote on who represents them and what goes into the app. The board exists to serve the people, not the other way around.</p>
            <p>This is a true co-op. No founder with veto power. No backroom decisions. No secret deletions. The code is open, the discussions are public, and every feature is voted on by the people who actually use the app.</p>
          </div>
          <div className="board-principles">
            <div className="reveal principle-card"><div className="principle-line" /><span className="principle-num">01</span><h4>Equal Vote</h4><p>Every funder gets one vote, equal to every other. No weighted voting, no premium tiers.</p></div>
            <div className="reveal principle-card"><div className="principle-line" /><span className="principle-num">02</span><h4>Community Voice</h4><p>Feature proposals are discussed and voted on openly in our Discord server. The majority decides.</p></div>
            <div className="reveal principle-card"><div className="principle-line" /><span className="principle-num">03</span><h4>Elected Board</h4><p>Board members are elected by the community, not appointed. Anyone can run, anyone can vote.</p></div>
          </div>
        </div>
      </section>

      <section id="funding" className="section">
        <div className="section-inner">
          <div className="reveal">
            <h2 className="section-label">Funding</h2>
            <h3 className="section-title">Support the co-op, own the app</h3>
          </div>
          <div className="reveal funding-text">
            <p>We want to prioritize the people&rsquo;s wishes and keep the app as free as possible; however, we still appreciate each person who donates and we want to show that to you.</p>
            <p>In our co-op structure, each person who funds our project, whether it is through Patreon, Substack, or Kickstarter, you will have ownership to the app, which means, you will have an opinion and voting say on what goes in Grainy and what does not.</p>
            <p><strong>Kickstarter backers</strong> will have separate representation of board than our Patreon and Substack subscribers, but will each have their own board representation that they vote in. (Please note, if you subscribed to Patreon or Substack and you also back the Kickstarter, you have voting power through Kickstarter only.)</p>
          </div>
          <div className="fund-platforms">
            <a href="#" className="reveal fund-link"><span className="fund-link-num">P</span><span className="fund-link-name">Patreon</span><span className="fund-link-arrow"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></span></a>
            <a href="#" className="reveal fund-link"><span className="fund-link-num">S</span><span className="fund-link-name">Substack</span><span className="fund-link-arrow"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></span></a>
            <a href="#" className="reveal fund-link"><span className="fund-link-num">K</span><span className="fund-link-name">Kickstarter</span><span className="fund-link-arrow"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></span></a>
          </div>
          <div className="reveal" style={{ marginTop: '5rem' }}>
            <h3 className="subsection-title">Subscriptions</h3>
            <div className="sub-text"><p>In the future, we plan to offer special features only available to subscribers on the app directly. These special features will be voted on in our Discord Server by the members of the server. We plan to keep the monthly cost of the subscription <strong>under $5 USD</strong>.</p></div>
            <div className="perks-grid">
              <div className="reveal perk-card"><div className="perk-card-num">B</div><h4>Special Badge</h4><p>If you are a subscriber during the first year of the apps launch, you will receive a founder subscriber badge.</p></div>
              <div className="reveal perk-card"><div className="perk-card-num">A</div><h4>No Ads</h4><p>Unless they are from your friends of course. Support only your friends when scrolling on the app. No ads from other businesses.</p></div>
              <div className="reveal perk-card"><div className="perk-card-num">C</div><h4>Extra Customization</h4><p>Gain more ways to make your profile stand out with additional themes, layouts, and personalization options.</p></div>
              <div className="reveal perk-card"><div className="perk-card-num">S</div><h4>Small Business Ads</h4><p>Support small businesses in your community with targeted advertisement options that do not exploit user data.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section id="lore" className="section section-alt">
        <div className="section-inner">
          <div className="reveal">
            <h2 className="section-label">Lore</h2>
            <h3 className="section-title">The story behind Grainy</h3>
          </div>
          <div className="lore-chapters">
            <div className="reveal lore-chapter">
              <div className="lore-chapter-num">I</div>
              <h4>The Breach of Trust</h4>
              <p>The project was born out of a massive breach of trust. The core team originally met while working on an app called <strong>Breader</strong>. The founder of that project, <strong>Beetroot</strong>, publicly advertised it as a community-driven co-op. In reality, the development structure was the exact opposite. We do not disclose the real names of those involved.</p>
              <p>Beetroot used the passion of hundreds of volunteers as free labor to design his app. He demanded final, authoritative control over every single feature, completely destroying the concept of a co-op.</p>
            </div>
            <div className="reveal lore-chapter">
              <div className="lore-chapter-num">II</div>
              <h4>The Breaking Point</h4>
              <p>When developers raised critical red flags regarding the codebase to protect future users, Beetroot martyred and alienated them, publicly painting them as immature or incapable of teamwork. He refused to give the community any voting power over what got added to the platform.</p>
              <p>He would secretly delete written code he personally disliked, showing total disrespect for the actual manual labor it takes to build software. He wanted to have final authoritative say of everything that got added to the app, but that is not a co-op or how it works, and he knows it.</p>
            </div>
            <div className="reveal lore-chapter">
              <div className="lore-chapter-num">III</div>
              <h4>A New Beginning</h4>
              <p>We walked away from that fake structure to start <strong>Grainy</strong>. We do not care about corporate profit margins; we care about the people. We are eliminating addictive algorithmic scrolling, replacing it with a clean, functional feed that only shows updates from your actual friends.</p>
              <p>We are interested in the people at Grainy. We are not interested in the profits that we could make, but interested in providing a social media that is not trying to shove AI down your throat. We respect each and everyone of you and your privacy, so we are making sure your information is protected on the app, but also not stored someplace unsafe.</p>
              <div className="lore-closing">Against the grain. Together.</div>
            </div>
          </div>
        </div>
      </section>

      <section id="join" className="section">
        <div className="section-inner">
          <div className="reveal">
            <h2 className="section-label">Join</h2>
            <h3 className="section-title">Become a member of the co-op</h3>
            <p className="join-cta-desc">Membership is not about paying. It is about being part of something. Prove your timing, get your unique bumber, and join the community.</p>
            <button className="btn btn-primary" onClick={() => setShowJoin(true)}>Start the challenge</button>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-top">
            <div className="footer-brand"><span className="footer-g">G</span>rainy</div>
            <p className="footer-tag">against the grain</p>
          </div>
          <div className="footer-links">
            <a href="#about">About</a><a href="#features">Features</a><a href="#team">Team</a><a href="#board">Board</a><a href="#funding">Funding</a><a href="#lore">Lore</a><a href="#join">Join</a>
            <a href={DISCORD_LINK} target="_blank" rel="noopener noreferrer">Discord</a><a href="#">Patreon</a><a href="#">Substack</a><a href="#">Kickstarter</a>
          </div>
          <div className="footer-divider" />
          <p className="footer-copy">&copy; {new Date().getFullYear()} Grainy Co-op &mdash; for the people, by the people</p>
        </div>
      </footer>
    </div>
  )
}

export default App
