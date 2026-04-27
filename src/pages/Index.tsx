import { useState, useEffect, useRef } from 'react';
import Icon from '@/components/ui/icon';

type Section = 'home' | 'download' | 'docs' | 'requirements';

const VERSIONS = [
  {
    id: 'pro',
    label: 'PRO',
    version: '2026.1.0',
    date: '26.04.2026',
    size: '4.7 ГБ',
    badge: 'РЕКОМЕНДУЕТСЯ',
    badgeColor: 'cyan',
    desc: 'Полная версия с ИИ-модулем «Алиса» и интеграцией ФРИА',
    features: ['ИИ-ассистент «Алиса»', 'Модуль фонда ФРИА', 'GitHub / GitLab', 'Визуальный редактор'],
  },
  {
    id: 'enterprise',
    label: 'ENTERPRISE',
    version: '2026.1.0-ent',
    date: '26.04.2026',
    size: '6.2 ГБ',
    badge: 'КОРПОРАТИВ',
    badgeColor: 'purple',
    desc: 'Расширенная версия для команд с приоритетной поддержкой',
    features: ['Всё из PRO', 'Мультипользовательский режим', 'SSO / LDAP', 'SLA 99.9%'],
  },
  {
    id: 'free',
    label: 'FREE',
    version: '2026.1.0-ce',
    date: '26.04.2026',
    size: '1.1 ГБ',
    badge: 'БЕСПЛАТНО',
    badgeColor: 'green',
    desc: 'Базовая версия без интеграций, до 3 проектов',
    features: ['Базовый конструктор', 'До 3 проектов', 'Экспорт ограничен', 'Без ИИ-модуля'],
  },
];

const OS_TABS = ['Windows', 'Linux', 'macOS'];

const DOC_SECTIONS = [
  { icon: 'BookOpen', title: 'Руководство пользователя', file: 'user_guide.pdf', pages: 148 },
  { icon: 'Code', title: 'API Reference', file: 'api_reference.pdf', pages: 312 },
  { icon: 'Zap', title: 'Быстрый старт', file: 'quickstart.pdf', pages: 24 },
  { icon: 'Settings', title: 'Настройка интеграций', file: 'integrations.pdf', pages: 76 },
  { icon: 'Shield', title: 'Лицензионное соглашение', file: 'license.pdf', pages: 18 },
  { icon: 'RefreshCw', title: 'Журнал изменений', file: 'changelog.txt', pages: null },
];

const REQ_TABS = ['Минимальные', 'Рекомендуемые'];
const REQUIREMENTS = {
  min: [
    { icon: 'Monitor', label: 'ОС', value: 'Windows 10/11 (64-bit), Ubuntu 22.04+, macOS 14.0+' },
    { icon: 'Cpu', label: 'Процессор', value: 'Intel Core i5 или аналог AMD / Apple Silicon' },
    { icon: 'MemoryStick', label: 'ОЗУ', value: '8 ГБ' },
    { icon: 'HardDrive', label: 'Место на диске', value: '20 ГБ (SSD рекомендуется)' },
    { icon: 'Layers', label: 'Видеокарта', value: 'NVIDIA CUDA 11.8+ (4 ГБ VRAM) или аналог AMD' },
    { icon: 'Wifi', label: 'Интернет', value: '10 Мбит/с и выше' },
  ],
  rec: [
    { icon: 'Monitor', label: 'ОС', value: 'Windows 11 Pro, Debian 12+, macOS (любая)' },
    { icon: 'Cpu', label: 'Процессор', value: 'Intel Core i7 / AMD Ryzen 7 / Apple M1 Pro+' },
    { icon: 'MemoryStick', label: 'ОЗУ', value: '16 ГБ и более' },
    { icon: 'HardDrive', label: 'Место на диске', value: '50 ГБ SSD' },
    { icon: 'Layers', label: 'Видеокарта', value: 'NVIDIA RTX 3060 (8 ГБ VRAM), CUDA 12.0+' },
    { icon: 'Wifi', label: 'Интернет', value: '100 Мбит/с и выше' },
  ],
};

function NavBar({ active, setActive }: { active: Section; setActive: (s: Section) => void }) {
  const navItems: { id: Section; label: string; icon: string }[] = [
    { id: 'home', label: 'Главная', icon: 'Home' },
    { id: 'download', label: 'Загрузка', icon: 'Download' },
    { id: 'docs', label: 'Документация', icon: 'FileText' },
    { id: 'requirements', label: 'Требования', icon: 'Server' },
  ];

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3"
      style={{ background: 'rgba(6,10,15,0.92)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(0,255,255,0.15)' }}
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded flex items-center justify-center" style={{ background: 'rgba(0,255,255,0.1)', border: '1px solid rgba(0,255,255,0.4)' }}>
          <Icon name="Zap" size={16} className="neon-text-cyan" />
        </div>
        <span className="font-orbitron text-sm font-bold neon-text-cyan tracking-widest">NEUROBUILDER</span>
        <span className="font-orbitron text-xs font-light" style={{ color: 'rgba(0,255,255,0.4)' }}>PRO</span>
      </div>

      <div className="flex items-center gap-1">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActive(item.id)}
            className="flex items-center gap-2 px-4 py-2 text-xs font-orbitron tracking-wider transition-all duration-200"
            style={{
              color: active === item.id ? 'var(--neon-cyan)' : 'rgba(180,220,220,0.4)',
              background: active === item.id ? 'rgba(0,255,255,0.08)' : 'transparent',
              borderBottom: active === item.id ? '1px solid var(--neon-cyan)' : '1px solid transparent',
            }}
          >
            <Icon name={item.icon} size={13} />
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full animate-pulse-neon" style={{ background: 'var(--neon-green)', boxShadow: '0 0 6px var(--neon-green)' }} />
        <span className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.45)' }}>v2026.1.0</span>
      </div>
    </nav>
  );
}

function HomeSection({ setActive }: { setActive: (s: Section) => void }) {
  const [tick, setTick] = useState(true);
  useEffect(() => {
    const t = setInterval(() => setTick(v => !v), 500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center pt-16 px-6 animate-float-up">
      <div className="text-center mb-16 max-w-4xl">
        <div className="font-mono-custom text-xs mb-6 flex items-center justify-center gap-2" style={{ color: 'rgba(0,255,255,0.5)' }}>
          <span style={{ color: 'var(--neon-green)' }}>&gt;</span>
          <span>СИСТЕМА ИНИЦИАЛИЗИРОВАНА</span>
          <span className="animate-blink">{tick ? '█' : '\u00a0'}</span>
        </div>

        <h1
          className="font-orbitron font-black mb-4 glitch-text leading-none"
          data-text="NEUROBUILDER PRO"
          style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', color: 'var(--neon-cyan)', textShadow: '0 0 30px rgba(0,255,255,0.5), 0 0 80px rgba(0,255,255,0.2)' }}
        >
          NEUROBUILDER PRO
        </h1>

        <div className="font-orbitron text-lg font-light mb-8" style={{ color: 'var(--neon-purple)', letterSpacing: '0.3em', textShadow: '0 0 15px rgba(191,0,255,0.6)' }}>
          ИНТЕГРАЦИЯ ФРИА «АЛИСА»
        </div>

        <p className="font-roboto text-base mb-12 max-w-2xl mx-auto leading-relaxed" style={{ color: 'rgba(180,220,220,0.7)' }}>
          Профессиональная платформа для создания ИИ-приложений с локальным ассистентом «Алиса».
          Конструктор нового поколения для разработчиков и команд.
        </p>

        <div className="flex items-center justify-center gap-4 flex-wrap">
          <button
            onClick={() => setActive('download')}
            className="neon-btn neon-btn-primary px-8 py-3 text-sm font-orbitron tracking-widest flex items-center gap-3"
            style={{ borderRadius: 2 }}
          >
            <Icon name="Download" size={16} />
            СКАЧАТЬ СЕЙЧАС
          </button>
          <button
            onClick={() => setActive('docs')}
            className="neon-btn px-8 py-3 text-sm flex items-center gap-3"
            style={{ borderRadius: 2 }}
          >
            <Icon name="FileText" size={16} />
            ДОКУМЕНТАЦИЯ
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl">
        {[
          { icon: 'Brain', label: 'ИИ-ассистент', value: '«Алиса» локально', color: 'cyan' },
          { icon: 'Shield', label: 'Учредитель', value: 'Николаев В.В.', color: 'purple' },
          { icon: 'Calendar', label: 'Дата выпуска', value: '26.04.2026', color: 'cyan' },
        ].map(item => (
          <div key={item.label} className="card-cyber corner-tl corner-tr p-5 text-center" style={{ borderRadius: 2 }}>
            <Icon name={item.icon} size={24} className={item.color === 'cyan' ? 'neon-text-cyan mx-auto mb-3' : 'neon-text-purple mx-auto mb-3'} />
            <div className="font-mono-custom text-xs mb-1" style={{ color: 'rgba(0,255,255,0.4)' }}>{item.label}</div>
            <div className="font-orbitron text-sm font-bold" style={{ color: item.color === 'cyan' ? 'var(--neon-cyan)' : 'var(--neon-purple)' }}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DownloadSection() {
  const [selectedVersion, setSelectedVersion] = useState('pro');
  const [selectedOS, setSelectedOS] = useState('Windows');
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const version = VERSIONS.find(v => v.id === selectedVersion)!;

  const startDownload = () => {
    if (downloading || done) return;
    setDownloading(true);
    setProgress(0);
    setDone(false);
    let p = 0;
    intervalRef.current = setInterval(() => {
      p += Math.random() * 4 + 1;
      if (p >= 100) {
        p = 100;
        clearInterval(intervalRef.current!);
        setDownloading(false);
        setDone(true);
      }
      setProgress(Math.round(p));
    }, 120);
  };

  const reset = () => { setDone(false); setProgress(0); };

  const getInstallCmd = () => {
    if (selectedOS === 'Windows') return `NeuroBuilder_Pro_Setup_2026.exe`;
    if (selectedOS === 'Linux') return `sudo ./install.sh`;
    return `neurobuilder_pro_2026.dmg`;
  };

  const colorMap: Record<string, string> = { cyan: 'var(--neon-cyan)', purple: 'var(--neon-purple)', green: 'var(--neon-green)' };

  return (
    <div className="min-h-screen pt-24 px-6 pb-12 animate-float-up">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <h2 className="font-orbitron text-2xl font-bold mb-2 neon-text-cyan tracking-widest">ЗАГРУЗКА</h2>
          <div className="h-px w-24" style={{ background: 'linear-gradient(90deg, var(--neon-cyan), transparent)' }} />
        </div>

        <div className="mb-8">
          <div className="font-mono-custom text-xs mb-4" style={{ color: 'rgba(0,255,255,0.4)' }}>// ВЫБЕРИТЕ ВЕРСИЮ</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {VERSIONS.map(v => (
              <button
                key={v.id}
                onClick={() => { setSelectedVersion(v.id); setDone(false); setProgress(0); }}
                className="card-cyber text-left p-5 transition-all duration-200"
                style={{
                  borderRadius: 2,
                  border: selectedVersion === v.id
                    ? `1px solid ${colorMap[v.badgeColor]}`
                    : '1px solid rgba(26,48,64,0.8)',
                  boxShadow: selectedVersion === v.id
                    ? `0 0 20px ${v.badgeColor === 'cyan' ? 'rgba(0,255,255,0.12)' : v.badgeColor === 'purple' ? 'rgba(191,0,255,0.12)' : 'rgba(0,255,136,0.12)'}`
                    : 'none',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-orbitron text-base font-black" style={{ color: colorMap[v.badgeColor] }}>{v.label}</span>
                  <span className="font-mono-custom text-xs px-2 py-0.5" style={{ border: `1px solid ${colorMap[v.badgeColor]}`, color: colorMap[v.badgeColor], opacity: 0.8 }}>{v.badge}</span>
                </div>
                <p className="font-roboto text-xs mb-3" style={{ color: 'rgba(180,220,220,0.55)' }}>{v.desc}</p>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.4)' }}>{v.size}</span>
                  <span className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.35)' }}>{v.version}</span>
                </div>
                <ul className="space-y-1">
                  {v.features.map(f => (
                    <li key={f} className="flex items-center gap-2 font-roboto text-xs" style={{ color: 'rgba(180,220,220,0.6)' }}>
                      <Icon name="ChevronRight" size={10} className="neon-text-cyan flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>
        </div>

        <div className="card-cyber p-6 mb-6" style={{ borderRadius: 2 }}>
          <div className="font-mono-custom text-xs mb-4" style={{ color: 'rgba(0,255,255,0.4)' }}>// ОПЕРАЦИОННАЯ СИСТЕМА</div>
          <div className="flex gap-2 mb-6">
            {OS_TABS.map(os => (
              <button
                key={os}
                onClick={() => setSelectedOS(os)}
                className="px-5 py-2 font-orbitron text-xs tracking-wider transition-all duration-200"
                style={{
                  border: `1px solid ${selectedOS === os ? 'var(--neon-cyan)' : 'rgba(26,48,64,0.8)'}`,
                  background: selectedOS === os ? 'rgba(0,255,255,0.08)' : 'transparent',
                  color: selectedOS === os ? 'var(--neon-cyan)' : 'rgba(180,220,220,0.4)',
                  borderRadius: 2,
                }}
              >{os}</button>
            ))}
          </div>

          <div className="font-mono-custom text-xs p-4 mb-6 flex items-center gap-3" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(26,48,64,0.8)', borderRadius: 2 }}>
            <Icon name="Terminal" size={14} className="neon-text-cyan flex-shrink-0" />
            <span style={{ color: 'var(--neon-green)' }}>{getInstallCmd()}</span>
          </div>

          {!done ? (
            <button
              onClick={startDownload}
              disabled={downloading}
              className="w-full py-4 font-orbitron text-sm tracking-widest flex items-center justify-center gap-3 transition-all duration-200"
              style={{
                border: '1px solid var(--neon-cyan)',
                background: downloading ? 'rgba(0,255,255,0.04)' : 'rgba(0,255,255,0.1)',
                color: 'var(--neon-cyan)',
                boxShadow: downloading ? 'none' : '0 0 20px rgba(0,255,255,0.18)',
                borderRadius: 2,
                cursor: downloading ? 'not-allowed' : 'pointer',
              }}
            >
              {downloading
                ? <><Icon name="Loader" size={16} className="animate-spin" /> ЗАГРУЗКА {progress}%</>
                : <><Icon name="Download" size={16} /> СКАЧАТЬ NeuroBuilder {version.label} для {selectedOS}</>
              }
            </button>
          ) : (
            <button
              onClick={reset}
              className="w-full py-4 font-orbitron text-sm tracking-widest flex items-center justify-center gap-3"
              style={{ border: '1px solid var(--neon-green)', background: 'rgba(0,255,136,0.08)', color: 'var(--neon-green)', borderRadius: 2 }}
            >
              <Icon name="CheckCircle" size={16} />
              ФАЙЛ ПОЛУЧЕН — СКАЧАТЬ ЕЩЁ РАЗ
            </button>
          )}

          {(downloading || done) && (
            <div className="mt-4">
              <div className="flex justify-between mb-2">
                <span className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.45)' }}>
                  {done ? 'ЗАВЕРШЕНО' : `${version.size}`}
                </span>
                <span className="font-mono-custom text-xs neon-text-cyan">{progress}%</span>
              </div>
              <div className="h-1.5 w-full" style={{ background: 'rgba(26,48,64,0.8)', borderRadius: 1 }}>
                <div
                  className="h-full transition-all duration-150"
                  style={{
                    width: `${progress}%`,
                    background: done
                      ? 'linear-gradient(90deg, var(--neon-green), rgba(0,255,136,0.6))'
                      : 'linear-gradient(90deg, var(--neon-cyan), var(--neon-purple))',
                    boxShadow: done ? '0 0 8px var(--neon-green)' : '0 0 8px var(--neon-cyan)',
                    borderRadius: 1,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.25)' }}>
          SHA-256: a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2
        </div>
      </div>
    </div>
  );
}

function DocsSection() {
  return (
    <div className="min-h-screen pt-24 px-6 pb-12 animate-float-up">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <h2 className="font-orbitron text-2xl font-bold mb-2 neon-text-cyan tracking-widest">ДОКУМЕНТАЦИЯ</h2>
          <div className="h-px w-24" style={{ background: 'linear-gradient(90deg, var(--neon-cyan), transparent)' }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {DOC_SECTIONS.map(doc => (
            <div key={doc.file} className="card-cyber p-5 flex items-start gap-4 cursor-pointer group transition-all duration-200 hover:border-cyan-700" style={{ borderRadius: 2 }}>
              <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center" style={{ background: 'rgba(0,255,255,0.06)', border: '1px solid rgba(0,255,255,0.2)', borderRadius: 2 }}>
                <Icon name={doc.icon} size={18} className="neon-text-cyan" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-orbitron text-sm font-bold mb-1" style={{ color: 'rgba(180,220,220,0.9)' }}>{doc.title}</div>
                <div className="flex items-center gap-3">
                  <span className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.4)' }}>{doc.file}</span>
                  {doc.pages && <span className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.3)' }}>{doc.pages} стр.</span>}
                </div>
              </div>
              <Icon name="ExternalLink" size={14} className="flex-shrink-0 mt-1" style={{ color: 'rgba(0,255,255,0.3)' }} />
            </div>
          ))}
        </div>

        <div className="card-cyber p-6" style={{ borderRadius: 2 }}>
          <div className="font-mono-custom text-xs mb-5" style={{ color: 'rgba(0,255,255,0.4)' }}>// ЛИЦЕНЗИОННЫЕ ТАРИФЫ</div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-roboto">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(0,255,255,0.12)' }}>
                  {['Версия', 'Проекты', 'Экспорт', 'Отчисления в фонд', 'Особенности'].map(h => (
                    <th key={h} className="font-orbitron text-left py-2 pr-6 tracking-wider" style={{ color: 'rgba(0,255,255,0.55)', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { v: 'Бесплатная', p: '3', exp: 'Нет', f: '0%', n: 'Базовые функции, без фонда', c: 'var(--neon-green)' },
                  { v: 'PRO', p: 'Безлимит', exp: 'Да', f: '49%', n: 'ИИ-ассистент, ФРИА', c: 'var(--neon-cyan)' },
                  { v: 'Enterprise', p: 'Безлимит', exp: 'Да', f: '49%', n: 'SSO, команды, SLA', c: 'var(--neon-purple)' },
                ].map(row => (
                  <tr key={row.v} style={{ borderBottom: '1px solid rgba(26,48,64,0.4)' }}>
                    <td className="py-3 pr-6 font-orbitron font-bold" style={{ color: row.c }}>{row.v}</td>
                    <td className="py-3 pr-6" style={{ color: 'rgba(180,220,220,0.7)' }}>{row.p}</td>
                    <td className="py-3 pr-6" style={{ color: 'rgba(180,220,220,0.7)' }}>{row.exp}</td>
                    <td className="py-3 pr-6" style={{ color: 'rgba(180,220,220,0.7)' }}>{row.f}</td>
                    <td className="py-3" style={{ color: 'rgba(180,220,220,0.5)' }}>{row.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function RequirementsSection() {
  const [tab, setTab] = useState(0);
  const items = tab === 0 ? REQUIREMENTS.min : REQUIREMENTS.rec;

  return (
    <div className="min-h-screen pt-24 px-6 pb-12 animate-float-up">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <h2 className="font-orbitron text-2xl font-bold mb-2 neon-text-cyan tracking-widest">СИСТЕМНЫЕ ТРЕБОВАНИЯ</h2>
          <div className="h-px w-24" style={{ background: 'linear-gradient(90deg, var(--neon-cyan), transparent)' }} />
        </div>

        <div className="flex gap-2 mb-8">
          {REQ_TABS.map((t, i) => (
            <button
              key={t}
              onClick={() => setTab(i)}
              className="px-6 py-2 font-orbitron text-xs tracking-wider transition-all duration-200"
              style={{
                border: `1px solid ${tab === i ? 'var(--neon-cyan)' : 'rgba(26,48,64,0.8)'}`,
                background: tab === i ? 'rgba(0,255,255,0.08)' : 'transparent',
                color: tab === i ? 'var(--neon-cyan)' : 'rgba(180,220,220,0.4)',
                borderRadius: 2,
              }}
            >{t}</button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-10">
          {items.map(item => (
            <div key={item.label} className="card-cyber p-5 flex items-start gap-4" style={{ borderRadius: 2 }}>
              <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center" style={{ background: 'rgba(0,255,255,0.05)', border: '1px solid rgba(0,255,255,0.15)', borderRadius: 2 }}>
                <Icon name={item.icon} size={16} className="neon-text-cyan" />
              </div>
              <div>
                <div className="font-orbitron text-xs mb-1 tracking-wider" style={{ color: 'rgba(0,255,255,0.5)' }}>{item.label.toUpperCase()}</div>
                <div className="font-roboto text-sm" style={{ color: 'rgba(180,220,220,0.85)' }}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="card-cyber p-6" style={{ borderRadius: 2, border: '1px solid rgba(191,0,255,0.2)' }}>
          <div className="flex items-start gap-4">
            <Icon name="AlertTriangle" size={20} className="neon-text-purple flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-orbitron text-sm font-bold mb-3" style={{ color: 'var(--neon-purple)' }}>ПРЕДВАРИТЕЛЬНЫЕ ЗАВИСИМОСТИ</div>
              <div className="font-roboto text-sm space-y-2" style={{ color: 'rgba(180,220,220,0.7)' }}>
                {['Python 3.10+ — обязателен', 'Git 2.30+ — для интеграций', 'Docker 20.10+ — для изолированной среды', 'Драйвер NVIDIA CUDA — для GPU-ускорения ИИ'].map(dep => (
                  <div key={dep} className="flex items-center gap-2">
                    <Icon name="ChevronRight" size={12} className="neon-text-cyan flex-shrink-0" />
                    {dep}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const Index = () => {
  const [active, setActive] = useState<Section>('home');
  return (
    <div style={{ minHeight: '100vh', background: 'var(--dark-bg)' }}>
      <div className="scanline" />
      <NavBar active={active} setActive={setActive} />
      {active === 'home' && <HomeSection setActive={setActive} />}
      {active === 'download' && <DownloadSection />}
      {active === 'docs' && <DocsSection />}
      {active === 'requirements' && <RequirementsSection />}
    </div>
  );
};

export default Index;
