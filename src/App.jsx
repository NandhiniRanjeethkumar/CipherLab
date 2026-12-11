import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  Copy,
  FlaskConical,
  History as HistoryIcon,
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UnlockKeyhole,
  X,
} from 'lucide-react'
import { Bar } from 'react-chartjs-2'
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
} from 'chart.js'
import { caesarCipher, vigenereCipher } from './utils/ciphers'
import './App.css'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

const STORAGE_KEY = 'cipherlab-history'
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'caesar', label: 'Caesar cipher', icon: ArrowLeftRight },
  { id: 'vigenere', label: 'Vigenère cipher', icon: KeyRound },
  { id: 'brute', label: 'Brute force', icon: UnlockKeyhole },
  { id: 'frequency', label: 'Frequency analysis', icon: BarChart3 },
  { id: 'history', label: 'History', icon: HistoryIcon },
  { id: 'about', label: 'About the lab', icon: BookOpen },
]
const PAGE_TITLES = Object.fromEntries(NAV_ITEMS.map(({ id, label }) => [id, label]))
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

function readHistory() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return { items: [], error: '' }
    const items = JSON.parse(saved)
    if (!Array.isArray(items)) throw new Error('History data is not a list.')
    if (items.some((item) => !item || typeof item.id !== 'string' || typeof item.algorithm !== 'string' || typeof item.operation !== 'string' || typeof item.original !== 'string' || typeof item.result !== 'string' || typeof item.timestamp !== 'string')) {
      throw new Error('History contains an invalid entry.')
    }
    return { items, error: '' }
  } catch {
    return { items: [], error: 'Saved history could not be read. New operations will still work.' }
  }
}

function App() {
  const [page, setPage] = useState('dashboard')
  const [historySeed] = useState(readHistory)
  const [history, setHistory] = useState(historySeed.items)
  const [toast, setToast] = useState(historySeed.error)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const navigate = (nextPage) => {
    setPage(nextPage)
    setSidebarOpen(false)
  }

  const persistHistory = (nextHistory) => {
    setHistory(nextHistory)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextHistory))
    } catch {
      setToast('Could not save history to this browser. Check your storage settings.')
    }
  }

  const recordOperation = (algorithm, operation, original, result) => {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      algorithm,
      operation,
      original,
      result,
      timestamp: new Date().toISOString(),
    }
    persistHistory([entry, ...history])
  }

  const copyText = async (value, label = 'Copied to clipboard') => {
    try {
      await navigator.clipboard.writeText(value)
      setToast(label)
    } catch {
      setToast('Clipboard access is unavailable in this browser.')
    }
  }

  const caesarCount = history.filter((entry) => entry.algorithm === 'Caesar').length
  const vigenereCount = history.filter((entry) => entry.algorithm === 'Vigenère').length

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><span /></div>
          <div className="brand-copy"><strong>cipher<span>lab</span></strong><small>CLASSICAL CRYPTOGRAPHY</small></div>
          <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}><X size={18} /></button>
        </div>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${page === id ? 'nav-active' : ''}`} onClick={() => navigate(id)}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {page === id && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="lab-card">
            <div className="lab-icon"><FlaskConical size={17} /></div>
            <div><strong>Learning mode</strong><span>Safe, local &amp; private</span></div>
            <span className="online-dot" />
          </div>
          <div className="sidebar-foot"><ShieldCheck size={14} /> Your data stays on this device</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button menu-button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
            <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{PAGE_TITLES[page]}</strong></div>
          </div>
          <div className="topbar-right">
            <span className="status-pill"><span className="status-dot" /> Educational lab</span>
            <div className="avatar">CL</div>
          </div>
        </header>
        <div className="page-content">
          {page === 'dashboard' && <Dashboard history={history} caesarCount={caesarCount} vigenereCount={vigenereCount} navigate={navigate} />}
          {page === 'caesar' && <CaesarPage onRecord={recordOperation} onCopy={copyText} />}
          {page === 'vigenere' && <VigenerePage onRecord={recordOperation} onCopy={copyText} />}
          {page === 'brute' && <BruteForcePage onCopy={copyText} />}
          {page === 'frequency' && <FrequencyPage />}
          {page === 'history' && <HistoryPage history={history} onCopy={copyText} onDelete={(id) => persistHistory(history.filter((entry) => entry.id !== id))} onClear={() => persistHistory([])} navigate={navigate} />}
          {page === 'about' && <AboutPage navigate={navigate} />}
        </div>
        <footer className="app-footer"><span>© 2026 CipherLab</span><span><span className="footer-dot" /> Built for curious minds</span></footer>
      </main>
      {toast && <div className="toast" role="status"><Check size={16} />{toast}<button aria-label="Dismiss notification" onClick={() => setToast('')}><X size={15} /></button></div>}
    </div>
  )
}

function PageIntro({ eyebrow, title, description, children }) {
  return <div className="page-intro"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{children}</div>
}

function Dashboard({ history, caesarCount, vigenereCount, navigate }) {
  const recent = history.slice(0, 4)
  return (
    <>
      <PageIntro eyebrow="YOUR CRYPTOGRAPHY WORKSPACE" title={<>Decode the <span>classics.</span></>} description="A hands-on lab for exploring the ciphers that started it all." >
        <button className="button button-primary" onClick={() => navigate('caesar')}><Sparkles size={16} /> Start experimenting <ArrowRight size={16} /></button>
      </PageIntro>
      <section className="welcome-banner">
        <div className="welcome-grid" />
        <div className="welcome-copy"><span className="welcome-tag"><span className="status-dot" /> CLASSICAL CRYPTOGRAPHY WORKBENCH</span><h2>Every secret has a story.</h2><p>Explore the clever ideas behind historic encryption—and learn why the world moved on.</p>
          <button className="text-button" onClick={() => navigate('about')}>Explore the fundamentals <ArrowRight size={15} /></button>
        </div>
        <div className="cipher-visual" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="visual-core"><LockKeyhole size={28} /></div><span className="orbit-letter letter-a">A</span><span className="orbit-letter letter-c">C</span><span className="orbit-letter letter-x">X</span><span className="orbit-letter letter-m">M</span></div>
      </section>
      <section className="stats-grid">
        <StatCard label="Total operations" value={history.length} icon={Activity} caption="Saved in your workspace" tone="blue" />
        <StatCard label="Caesar cipher" value={caesarCount} icon={ArrowLeftRight} caption="Shift-based operations" tone="lime" />
        <StatCard label="Vigenère cipher" value={vigenereCount} icon={KeyRound} caption="Keyword-based operations" tone="violet" />
      </section>
      <div className="section-heading"><div><div className="eyebrow">PICK YOUR STARTING POINT</div><h2>Explore the cipher lab</h2></div><span className="section-side-note"><ShieldCheck size={15} /> 100% in-browser</span></div>
      <section className="feature-grid">
        <FeatureCard number="01" title="Caesar cipher" subtitle="The classic letter shift" description="Shift each letter by a fixed number. Simple to use, surprisingly fun to crack." icon={ArrowLeftRight} tone="blue" onClick={() => navigate('caesar')} />
        <FeatureCard number="02" title="Vigenère cipher" subtitle="A secret with many keys" description="Use a keyword to apply a changing shift and disguise letter patterns." icon={KeyRound} tone="lime" onClick={() => navigate('vigenere')} />
      </section>
      <section className="dashboard-bottom">
        <div className="quick-card panel"><div className="panel-title"><div><div className="eyebrow">TOOLS AT A GLANCE</div><h3>Quick access</h3></div><Sparkles size={18} /></div><div className="quick-links">
          <QuickLink icon={UnlockKeyhole} title="Break a Caesar cipher" detail="Try all 26 possible shifts" onClick={() => navigate('brute')} />
          <QuickLink icon={BarChart3} title="Analyze letter frequency" detail="Visualize the A–Z distribution" onClick={() => navigate('frequency')} />
          <QuickLink icon={HistoryIcon} title="Browse your history" detail="Revisit past experiments" onClick={() => navigate('history')} />
        </div></div>
        <div className="recent-card panel"><div className="panel-title"><div><div className="eyebrow">YOUR WORKSPACE</div><h3>Recent activity</h3></div><button className="link-button" onClick={() => navigate('history')}>View all <ArrowRight size={14} /></button></div>
          {recent.length ? <div className="recent-list">{recent.map((entry) => <RecentItem key={entry.id} entry={entry} />)}</div> : <div className="empty-mini"><Clock3 size={20} /><span>No activity yet. Run a cipher to get started.</span></div>}
        </div>
      </section>
    </>
  )
}

function StatCard({ label, value, icon: Icon, caption, tone }) {
  return <div className="stat-card panel"><div className={`stat-icon ${tone}`}><Icon size={18} /></div><div className="stat-label">{label}</div><div className="stat-value">{value.toLocaleString()}</div><div className="stat-caption">{caption}</div><div className={`stat-spark ${tone}`}><span /><span /><span /><span /><span /><span /><span /></div></div>
}

function FeatureCard({ number, title, subtitle, description, icon: Icon, tone, onClick }) {
  return <button className={`feature-card panel ${tone}`} onClick={onClick}><div className="feature-top"><span className="feature-number">/{number}</span><span className="feature-icon"><Icon size={20} /></span></div><div className="feature-content"><span className="feature-subtitle">{subtitle}</span><h3>{title}</h3><p>{description}</p></div><span className="feature-link">Open cipher <ArrowRight size={15} /></span><div className="feature-decoration" aria-hidden="true">{tone === 'blue' ? 'A B C → D E F' : 'K E Y · K E Y'}</div></button>
}

function QuickLink({ icon: Icon, title, detail, onClick }) {
  return <button className="quick-link" onClick={onClick}><span className="quick-icon"><Icon size={17} /></span><span className="quick-copy"><strong>{title}</strong><small>{detail}</small></span><ChevronRight size={16} className="quick-chevron" /></button>
}

function RecentItem({ entry }) {
  return <div className="recent-item"><span className="recent-icon">{entry.algorithm === 'Caesar' ? <ArrowLeftRight size={15} /> : <KeyRound size={15} />}</span><span className="recent-copy"><strong>{entry.operation} · {entry.algorithm}</strong><small>{entry.original.slice(0, 35) || 'Empty input'}{entry.original.length > 35 ? '…' : ''}</small></span><time>{formatTime(entry.timestamp)}</time></div>
}

function formatTime(timestamp) {
  const date = new Date(timestamp)
  return Number.isNaN(date.getTime()) ? 'Unknown date' : date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function WorkbenchLayout({ eyebrow, title, description, children, note }) {
  return <><PageIntro eyebrow={eyebrow} title={title} description={description} />{note && <div className="info-note"><ShieldCheck size={16} /><span>{note}</span></div>}{children}</>
}

function CipherWorkbench({ algorithm, vigenere = false, onRecord, onCopy }) {
  const [input, setInput] = useState('')
  const [key, setKey] = useState(vigenere ? '' : '3')
  const [output, setOutput] = useState('')
  const [operation, setOperation] = useState('')
  const validKey = vigenere ? /[a-z]/i.test(key) : /^\d+$/.test(key) && Number(key) >= 0 && Number(key) <= 25

  const run = (direction) => {
    if (!input) { setOperation('empty'); setOutput(''); return }
    if (!validKey) { setOutput(''); setOperation('invalid'); return }
    const result = vigenere
      ? vigenereCipher(input, key, direction)
      : caesarCipher(input, Number(key), direction)
    const action = direction === 1 ? 'Encrypted' : 'Decrypted'
    setOutput(result)
    setOperation(action)
    onRecord(algorithm, action, input, result)
  }
  const clear = () => { setInput(''); setOutput(''); setOperation('') }
  const placeholder = vigenere ? 'Type or paste your message here…' : 'The quick brown fox jumps over the lazy dog.'

  return <WorkbenchLayout eyebrow={`${algorithm.toUpperCase()} WORKBENCH`} title={vigenere ? 'Vigenère cipher' : 'Caesar cipher'} description={vigenere ? 'Encrypt and decrypt messages with a repeating keyword.' : 'Shift each letter through the alphabet with a key from 0 to 25.'} note="Your messages are processed locally and never sent to a server.">
    <div className="workbench panel">
      <div className="workbench-header"><div><div className="eyebrow">MESSAGE TRANSFORMER</div><h2>Configure your cipher</h2></div><span className="local-badge"><ShieldCheck size={14} /> Local only</span></div>
      <div className="cipher-controls">
        <label className="field-label" htmlFor={vigenere ? 'keyword' : 'shift'}>{vigenere ? 'Secret keyword' : 'Shift key'}<span>{vigenere ? 'Letters only' : 'Choose a shift between 0 and 25'}</span></label>
        {vigenere
          ?           <div className="input-with-icon"><KeyRound size={17} /><input id="keyword" value={key} onChange={(event) => { setKey(event.target.value); setOperation(''); setOutput('') }} placeholder="e.g. LEMON" autoComplete="off" /><span className="input-suffix">KEY</span></div>
          :           <div className="shift-control"><input id="shift" type="number" min="0" max="25" value={key} onChange={(event) => { setKey(event.target.value); setOperation(''); setOutput('') }} /><div className="shift-stepper"><button aria-label="Decrease shift" onClick={() => { setKey(String(Math.max(0, Number(key || 0) - 1))); setOperation(''); setOutput('') }}><Minus size={12} /></button><button aria-label="Increase shift" onClick={() => { setKey(String(Math.min(25, Number(key || 0) + 1))); setOperation(''); setOutput('') }}><Plus size={12} /></button></div><div className="alphabet-preview"><span>ABCDEFGHIJKLMNOPQRSTUVWXYZ</span><span>{ALPHABET.map((_, index) => ALPHABET[(index + (Number(key) || 0)) % 26]).join('')}</span></div></div>}
      </div>
      <div className="text-panels">
        <div className="text-panel"><div className="text-panel-heading"><label htmlFor="source-text">{vigenere ? 'Plaintext' : 'Input message'}</label><span>{input.length} characters</span></div><textarea id="source-text" value={input} onChange={(event) => { setInput(event.target.value); setOperation(''); setOutput('') }} placeholder={placeholder} /><div className="text-panel-footer"><button className="quiet-button" onClick={() => { setInput('The quick brown fox jumps over the lazy dog.'); setOperation(''); setOutput('') }}>Use example</button><button className="quiet-button" onClick={clear}><RotateCcw size={13} /> Clear</button></div></div>
        <div className="transform-arrow"><ArrowRight size={18} /></div>
        <div className="text-panel output-panel"><div className="text-panel-heading"><label>Result</label><span>{output.length} characters</span></div><textarea value={output} readOnly placeholder="Your transformed message will appear here…" /><div className="text-panel-footer">{operation && operation !== 'invalid' && operation !== 'empty' ? <span className="result-label"><Check size={13} /> {operation} successfully</span> : operation === 'invalid' ? <span className="error-label">Enter a valid {vigenere ? 'alphabetic keyword' : 'shift from 0 to 25'}.</span> : operation === 'empty' ? <span className="error-label">Enter a message to encrypt or decrypt.</span> : <span className="subtle-hint">Output stays in this session</span>}<button className="quiet-button" disabled={!output} onClick={() => onCopy(output)}><Copy size={13} /> Copy</button></div></div>
      </div>
      <div className="workbench-actions"><span className="preserve-note"><Check size={14} /> Preserves case, spaces &amp; punctuation</span><div><button className="button button-secondary" onClick={() => run(-1)}><UnlockKeyhole size={15} /> Decrypt</button><button className="button button-primary" onClick={() => run(1)}><LockKeyhole size={15} /> Encrypt</button></div></div>
    </div>
    <div className="concept-strip"><div className={`concept-mark ${vigenere ? 'lime' : ''}`}><Sparkles size={17} /></div><div><strong>{vigenere ? 'A different shift for every letter' : 'One key, one consistent shift'}</strong><p>{vigenere ? 'Non-letter characters are kept as-is and do not advance the keyword.' : 'Each alphabetic character moves by the same number of places, wrapping from Z back to A.'}</p></div><button className="link-button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Learn more <ArrowRight size={14} /></button></div>
  </WorkbenchLayout>
}

function CaesarPage(props) {
  return <CipherWorkbench {...props} algorithm="Caesar" />
}

function VigenerePage(props) {
  return <CipherWorkbench {...props} algorithm="Vigenère" vigenere />
}

function BruteForcePage({ onCopy }) {
  const [input, setInput] = useState('')
  const [results, setResults] = useState([])
  const [error, setError] = useState('')
  const run = () => {
    if (!input.trim()) { setResults([]); setError('Enter an encrypted message to generate the possible shifts.'); return }
    setError('')
    setResults(Array.from({ length: 26 }, (_, shift) => ({ shift, result: caesarCipher(input, shift, -1) })))
  }
  return <WorkbenchLayout eyebrow="CAESAR CIPHER TOOL" title="Brute force" description="No key? No problem. Try every possible shift and see which one reveals the message." note="A Caesar cipher has only 26 possible keys—small enough to check them all.">
    <div className="panel brute-input"><div className="field-label">Encrypted message<span>Enter the ciphertext you want to explore</span></div><textarea value={input} onChange={(event) => { setInput(event.target.value); setResults([]); setError('') }} placeholder="Paste an encrypted message here…" />{error && <div className="inline-error">{error}</div>}<div className="brute-actions"><span>{input.length} characters · 26 possible shifts</span><button className="button button-primary" onClick={run}><Sparkles size={15} /> Try all shifts</button></div></div>
    {results.length > 0 && <div className="results-panel panel"><div className="results-heading"><div><div className="eyebrow">POSSIBLE DECRYPTIONS</div><h2>26 keys, one message</h2></div><span className="result-count">26 results</span></div><div className="brute-results">{results.map(({ shift, result }) => <div key={shift} className={`brute-row ${shift === 0 ? 'brute-row-zero' : ''}`}><span className="shift-number">{String(shift).padStart(2, '0')}</span><span className="brute-result-text">{result}</span><button className="copy-icon" aria-label={`Copy shift ${shift} result`} onClick={() => onCopy(result)}><Copy size={15} /></button>{shift === 0 && <span className="zero-tag">NO SHIFT</span>}</div>)}</div></div>}
  </WorkbenchLayout>
}

function FrequencyPage() {
  const [input, setInput] = useState('')
  const frequencies = useMemo(() => {
    const counts = Array(26).fill(0)
    for (const char of input.toUpperCase()) {
      const code = char.charCodeAt(0) - 65
      if (code >= 0 && code < 26) counts[code] += 1
    }
    const total = counts.reduce((sum, count) => sum + count, 0)
    const peak = Math.max(...counts)
    const mostFrequent = peak ? ALPHABET[counts.indexOf(peak)] : '—'
    return { counts, total, peak, mostFrequent, percentages: counts.map((count) => total ? (count / total) * 100 : 0) }
  }, [input])
  const chartData = {
    labels: ALPHABET,
    datasets: [{ data: frequencies.percentages, backgroundColor: frequencies.counts.map((count) => count === frequencies.peak && count > 0 ? '#b6f36b' : '#3478f6'), borderRadius: 4, borderSkipped: false, maxBarThickness: 26 }],
  }
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#0d1424', titleColor: '#f3f6fc', bodyColor: '#a5b0c4', borderColor: '#26344c', borderWidth: 1, callbacks: { label: (context) => ` ${context.parsed.y.toFixed(1)}% · ${frequencies.counts[context.dataIndex]} occurrences` } } },
    scales: { x: { grid: { display: false }, border: { display: false }, ticks: { color: '#75839b', font: { family: 'monospace', size: 10 } } }, y: { beginAtZero: true, border: { display: false }, grid: { color: 'rgba(126, 145, 174, 0.1)' }, ticks: { color: '#75839b', callback: (value) => `${value}%`, maxTicksLimit: 5 } } },
  }
  return <WorkbenchLayout eyebrow="PATTERN RECOGNITION" title="Frequency analysis" description="See which letters appear most often—and uncover the patterns hidden in a message.">
    <div className="frequency-layout"><div className="panel frequency-input"><div className="panel-title"><div><div className="eyebrow">YOUR SAMPLE</div><h3>Analyze a message</h3></div><button className="quiet-button" onClick={() => setInput('')}>Clear</button></div><textarea value={input} onChange={(event) => setInput(event.target.value)} placeholder="Enter text to analyze…&#10;&#10;Try a longer sample for a more meaningful frequency distribution." /><div className="sample-stats"><span><strong>{input.length}</strong> total characters</span><span><strong>{frequencies.total}</strong> letters analyzed</span></div><div className="frequency-facts"><div><span>Most frequent</span><strong className="lime-text">{frequencies.mostFrequent}</strong></div><div><span>Letter occurrences</span><strong>{frequencies.peak}</strong></div><div><span>Unique letters</span><strong>{frequencies.counts.filter(Boolean).length}<small> / 26</small></strong></div></div></div>
      <div className="panel chart-panel"><div className="panel-title"><div><div className="eyebrow">A–Z DISTRIBUTION</div><h3>Letter frequency</h3></div><span className="chart-unit">%</span></div><div className="chart-wrap"><Bar data={chartData} options={chartOptions} /></div><div className="chart-legend"><span><i className="legend-blue" /> Letter frequency</span><span><i className="legend-lime" /> Most frequent</span></div></div>
    </div>
    <div className="panel frequency-table"><div className="panel-title"><div><div className="eyebrow">FULL BREAKDOWN</div><h3>Every letter, counted</h3></div><span className="section-side-note">{frequencies.total} letters analyzed</span></div><div className="letter-grid">{ALPHABET.map((letter, index) => <div key={letter} className={`letter-cell ${frequencies.counts[index] === frequencies.peak && frequencies.peak > 0 ? 'letter-cell-hot' : ''}`}><span>{letter}</span><strong>{frequencies.counts[index]}</strong><small>{frequencies.percentages[index].toFixed(1)}%</small></div>)}</div></div>
  </WorkbenchLayout>
}

function HistoryPage({ history, onCopy, onDelete, onClear, navigate }) {
  return <WorkbenchLayout eyebrow="YOUR WORKSPACE" title="Operation history" description="A private record of the cipher experiments you have run on this device.">
    <div className="history-toolbar"><span>{history.length} {history.length === 1 ? 'operation' : 'operations'} saved</span><button className="button button-danger" disabled={!history.length} onClick={onClear}><Trash2 size={15} /> Clear history</button></div>
    {history.length ? <div className="history-list">{history.map((entry) => <div className="history-entry panel" key={entry.id}><div className="history-entry-top"><span className={`history-algorithm ${entry.algorithm === 'Vigenère' ? 'history-vigenere' : ''}`}>{entry.algorithm === 'Caesar' ? <ArrowLeftRight size={14} /> : <KeyRound size={14} />}{entry.algorithm}</span><span className="history-operation">{entry.operation}</span><time><Clock3 size={13} />{formatTime(entry.timestamp)}</time><button className="copy-icon" aria-label="Delete operation" onClick={() => onDelete(entry.id)}><Trash2 size={16} /></button></div><div className="history-flow"><div><span>ORIGINAL</span><p>{entry.original || '(empty)'}</p></div><ArrowRight size={16} /><div><span>RESULT</span><p>{entry.result || '(empty)'}</p></div><button className="quiet-button" onClick={() => onCopy(entry.result)}><Copy size={13} /> Copy</button></div></div>)}</div> : <div className="empty-state panel"><div className="empty-icon"><HistoryIcon size={23} /></div><h3>Your history starts here</h3><p>Run a Caesar or Vigenère operation and it will appear here automatically.</p><div><button className="button button-primary" onClick={() => navigate('caesar')}>Open Caesar cipher <ArrowRight size={15} /></button></div></div>}
  </WorkbenchLayout>
}

function AboutPage({ navigate }) {
  return <WorkbenchLayout eyebrow="THE IDEAS BEHIND THE CIPHERS" title="About the lab" description="A friendly introduction to the foundations of secret writing—and the limits of these historic methods.">
    <div className="about-hero panel"><div className="about-hero-icon"><BookOpen size={22} /></div><div><span className="eyebrow">A LITTLE HISTORY GOES A LONG WAY</span><h2>Before computers, there were clever ideas.</h2><p>Classical cryptography is the study of encryption techniques developed before the digital age. These ciphers turn readable messages into coded text using simple, hand-workable rules—and reveal how people have long tried to keep information private.</p></div></div>
    <div className="about-grid"><AboutCard number="01" title="The Caesar cipher" icon={ArrowLeftRight}><p>Named for Julius Caesar, this substitution cipher shifts every letter in a message by the same fixed number of places in the alphabet. With a shift of 3, A becomes D, B becomes E, and so on—wrapping from Z back to A.</p><div className="example-code"><span>MEET AT DAWN</span><ArrowRight size={15} /><strong>PHHW DW GDZQ</strong><small>Shift key: 3</small></div><button className="link-button" onClick={() => navigate('caesar')}>Try the Caesar cipher <ArrowRight size={14} /></button></AboutCard>
      <AboutCard number="02" title="The Vigenère cipher" icon={KeyRound}><p>The Vigenère cipher uses a keyword to create a different shift for each letter. The keyword repeats over the message: each key letter sets a shift value, making the same plaintext letter encrypt differently in different positions.</p><div className="example-code"><span>ATTACK</span><ArrowRight size={15} /><strong>LXFOPV</strong><small>Keyword: LEMON</small></div><button className="link-button" onClick={() => navigate('vigenere')}>Try the Vigenère cipher <ArrowRight size={14} /></button></AboutCard></div>
    <div className="about-warning"><div className="warning-icon"><ShieldCheck size={18} /></div><div><strong>Educational tools—not modern security.</strong><p>These ciphers are historically important, but they are not secure by today's standards. Caesar has just 26 possible keys, and Vigenère can be cracked using statistical patterns. For real-world privacy, use well-reviewed, modern cryptographic software instead.</p></div></div>
    <div className="history-note"><Clock3 size={17} /><p><strong>A lasting legacy.</strong> Though no longer secure, classical ciphers helped shape the ideas, vocabulary, and mathematical foundations that modern cryptography builds upon.</p></div>
  </WorkbenchLayout>
}

function AboutCard({ number, title, icon: Icon, children }) {
  return <article className="about-card panel"><div className="about-card-heading"><span className="feature-number">/{number}</span><span className="about-card-icon"><Icon size={18} /></span></div><h3>{title}</h3>{children}</article>
}

export default App
