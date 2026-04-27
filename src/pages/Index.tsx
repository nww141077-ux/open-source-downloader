import { useState, useEffect, useRef } from 'react';
import Icon from '@/components/ui/icon';

type Section = 'home' | 'download' | 'install' | 'docs' | 'requirements' | 'troubleshoot' | 'admin';

const ADMIN_AUTH_URL = 'https://functions.poehali.dev/e42f1711-26e4-4319-a637-9f4b31cb2751';

const VERSIONS = [
  {
    id: 'pro',
    label: 'PRO',
    version: '2026.1.0',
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
    size: '1.1 ГБ',
    badge: 'БЕСПЛАТНО',
    badgeColor: 'green',
    desc: 'Базовая версия без интеграций, до 3 проектов',
    features: ['Базовый конструктор', 'До 3 проектов', 'Экспорт ограничен', 'Без ИИ-модуля'],
  },
];

const INSTALL_STEPS = {
  Windows: [
    {
      num: '01',
      title: 'Подготовка системы',
      cmds: [],
      desc: 'Убедитесь, что установлены Python 3.10+, Git 2.30+ и Docker 20.10+. Создайте папку C:\\NeuroBuilder\\',
      sub: 'mkdir C:\\NeuroBuilder',
    },
    {
      num: '02',
      title: 'Скачать дистрибутив',
      cmds: [],
      desc: 'Перейдите в раздел «Загрузка» и скачайте файл установщика для Windows',
      sub: 'NeuroBuilder_Pro_Setup_2026.exe',
    },
    {
      num: '03',
      title: 'Запустить установщик',
      cmds: ['ПКМ → «Запуск от имени администратора»', 'Путь: C:\\Program Files\\NeuroBuilder\\', 'Отметить: ИИ-модуль «Алиса»', 'Отметить: Интеграция с ФРИА «Алиса»', 'Отметить: Добавить в PATH'],
      desc: 'Нажмите «Установить» и дождитесь завершения (5–10 минут)',
      sub: null,
    },
    {
      num: '04',
      title: 'Первый запуск',
      cmds: ['Меню «Пуск» → «NeuroBuilder Pro»'],
      desc: 'Войдите в аккаунт, привяжите учётную запись к ФРИА: fria-alice-{GUID}',
      sub: null,
    },
    {
      num: '05',
      title: 'Активация ИИ-модуля',
      cmds: ['Настройки → «Включить локальную модель „Алиса"»'],
      desc: 'Загрузка базовой модели ~5 ГБ происходит автоматически',
      sub: null,
    },
  ],
  Linux: [
    {
      num: '01',
      title: 'Подготовка системы',
      cmds: ['sudo apt update && sudo apt upgrade -y', 'sudo apt install python3.10 git docker.io -y'],
      desc: 'Обновите систему и установите зависимости',
      sub: null,
    },
    {
      num: '02',
      title: 'Распаковать архив',
      cmds: ['tar -xzf neurobuilder_pro_2026.tar.gz -C ~/neurobuilder/', 'mkdir -p ~/neurobuilder/bin'],
      desc: 'Распакуйте скачанный архив в домашнюю директорию',
      sub: null,
    },
    {
      num: '03',
      title: 'Запустить установщик',
      cmds: ['cd ~/neurobuilder', 'sudo chmod +x install.sh', 'sudo ./install.sh'],
      desc: 'Следуйте инструкциям на экране установщика',
      sub: null,
    },
    {
      num: '04',
      title: 'Добавить в PATH',
      cmds: ["echo 'export PATH=$PATH:~/neurobuilder/bin' >> ~/.bashrc", 'source ~/.bashrc'],
      desc: 'Добавьте путь в переменную окружения',
      sub: null,
    },
    {
      num: '05',
      title: 'Запуск',
      cmds: ['neurobuilder'],
      desc: 'Запустите приложение из терминала и пройдите первоначальную настройку',
      sub: null,
    },
  ],
  macOS: [
    {
      num: '01',
      title: 'Открыть образ диска',
      cmds: [],
      desc: 'Откройте скачанный файл neurobuilder_pro_2026.dmg двойным кликом',
      sub: 'neurobuilder_pro_2026.dmg',
    },
    {
      num: '02',
      title: 'Установить приложение',
      cmds: [],
      desc: 'Перетащите иконку NeuroBuilder Pro в папку «Программы» (Applications)',
      sub: null,
    },
    {
      num: '03',
      title: 'Разрешить запуск',
      cmds: ['Системные настройки → Конфиденциальность и безопасность', '«Всё равно открыть» для NeuroBuilder Pro'],
      desc: 'При первом запуске разрешите необходимые права в настройках безопасности macOS',
      sub: null,
    },
    {
      num: '04',
      title: 'Первый запуск',
      cmds: [],
      desc: 'Запустите из папки «Программы», войдите в аккаунт и привяжите ФРИА',
      sub: null,
    },
    {
      num: '05',
      title: 'Активация ИИ-модуля',
      cmds: ['Настройки → «Включить локальную модель „Алиса"»'],
      desc: 'Загрузка базовой модели ~5 ГБ происходит автоматически',
      sub: null,
    },
  ],
};

const TROUBLESHOOT = [
  { problem: 'Ошибка установки Python-зависимостей', solution: 'Установите Python 3.10+, добавьте в PATH, перезапустите установщик', icon: 'Package' },
  { problem: 'Не запускается ИИ-модуль', solution: 'Настройки → ИИ → «Перезагрузить модель». Проверьте наличие base_v1.bin', icon: 'Brain' },
  { problem: 'Нет связи с фондом ФРИА', solution: 'Проверьте интернет, ID фонда (fria-alice-{GUID}) и настройки платёжного шлюза', icon: 'Wifi' },
  { problem: 'Ошибка экспорта в GitHub', solution: 'Обновите токен доступа в «Интеграциях», проверьте права репозитория', icon: 'GitBranch' },
  { problem: 'Низкая производительность', solution: 'Настройки → «Графика» → «Использовать GPU» (требуется CUDA)', icon: 'Gauge' },
  { problem: 'Недостаточно прав для установки', solution: 'Запустите установщик от имени администратора (ПКМ → «Запуск от имени администратора»)', icon: 'Lock' },
  { problem: 'Прервалась загрузка ИИ-модели', solution: 'Настройки → ИИ → «Перезагрузить модель» — загрузка продолжится', icon: 'RefreshCw' },
  { problem: 'Docker не запускается', solution: 'Убедитесь, что Docker Desktop запущен и работает в фоне', icon: 'Box' },
];

const FILE_TREE = [
  { depth: 0, name: 'C:\\Program Files\\NeuroBuilder\\ (или ~/neurobuilder/)', type: 'root' },
  { depth: 1, name: 'app/', type: 'dir', comment: 'основное приложение' },
  { depth: 2, name: 'neurobuilder.exe', type: 'file', comment: 'главный исполняемый файл' },
  { depth: 2, name: 'modules/', type: 'dir', comment: '' },
  { depth: 3, name: 'ui_designer/', type: 'dir', comment: 'визуальный редактор' },
  { depth: 3, name: 'code_gen/', type: 'dir', comment: 'генератор кода' },
  { depth: 1, name: 'ai/', type: 'dir', comment: 'ИИ-модуль «Алиса»' },
  { depth: 2, name: 'alice_core.dll', type: 'file', comment: 'ядро ИИ' },
  { depth: 2, name: 'models/', type: 'dir', comment: '' },
  { depth: 3, name: 'base_v1.bin', type: 'file', comment: '~5 ГБ, скачивается при активации' },
  { depth: 1, name: 'fund/', type: 'dir', comment: 'модуль фонда ФРИА' },
  { depth: 2, name: 'fund_client.py', type: 'file', comment: 'клиент для связи с ФРИА' },
  { depth: 2, name: 'config.json', type: 'file', comment: 'настройки интеграции' },
  { depth: 1, name: 'integrations/', type: 'dir', comment: 'плагины' },
  { depth: 2, name: 'github/', type: 'dir', comment: '' },
  { depth: 2, name: 'gitlab/', type: 'dir', comment: '' },
  { depth: 1, name: 'docs/', type: 'dir', comment: 'документация' },
  { depth: 2, name: 'user_guide.pdf', type: 'file', comment: '' },
  { depth: 2, name: 'api_reference.pdf', type: 'file', comment: '' },
  { depth: 1, name: 'logs/', type: 'dir', comment: 'логи работы' },
  { depth: 2, name: 'install.log', type: 'file', comment: '' },
];

const DOC_SECTIONS = [
  { icon: 'BookOpen', title: 'Руководство пользователя', file: 'user_guide.pdf', pages: 148 },
  { icon: 'Code', title: 'API Reference', file: 'api_reference.pdf', pages: 312 },
  { icon: 'Zap', title: 'Быстрый старт', file: 'quickstart.pdf', pages: 24 },
  { icon: 'Settings', title: 'Настройка интеграций', file: 'integrations.pdf', pages: 76 },
  { icon: 'Shield', title: 'Лицензионное соглашение', file: 'license.pdf', pages: 18 },
  { icon: 'RefreshCw', title: 'Журнал изменений', file: 'changelog.txt', pages: null },
];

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

const colorMap: Record<string, string> = {
  cyan: 'var(--neon-cyan)',
  purple: 'var(--neon-purple)',
  green: 'var(--neon-green)',
};

// ─── NAVBAR ────────────────────────────────────────────────────────────────────
function NavBar({ active, setActive }: { active: Section; setActive: (s: Section) => void }) {
  const navItems: { id: Section; label: string; icon: string; admin?: boolean }[] = [
    { id: 'home', label: 'Главная', icon: 'Home' },
    { id: 'download', label: 'Загрузка', icon: 'Download' },
    { id: 'install', label: 'Установка', icon: 'Terminal' },
    { id: 'docs', label: 'Документация', icon: 'FileText' },
    { id: 'requirements', label: 'Требования', icon: 'Server' },
    { id: 'troubleshoot', label: 'Поддержка', icon: 'Wrench' },
    { id: 'admin', label: 'Admin', icon: 'Lock', admin: true },
  ];

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-2.5"
      style={{ background: 'rgba(5,8,13,0.95)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(0,255,255,0.12)' }}
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'rgba(0,255,255,0.08)', border: '1px solid rgba(0,255,255,0.35)', borderRadius: 3 }}>
          <Icon name="Zap" size={15} className="neon-text-cyan" />
        </div>
        <div>
          <div className="font-orbitron text-xs font-bold neon-text-cyan tracking-widest leading-none">NEUROBUILDER PRO</div>
          <div className="font-mono-custom text-xs leading-none mt-0.5" style={{ color: 'rgba(0,255,255,0.3)', fontSize: '0.6rem' }}>Учредитель: Николаев В.В. · 26.04.2026</div>
        </div>
      </div>

      <div className="flex items-center">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActive(item.id)}
            className="flex items-center gap-1.5 px-3 py-2.5 font-orbitron tracking-wide transition-all duration-200"
            style={{
              color: item.admin
                ? active === item.id ? 'var(--neon-purple)' : 'rgba(191,0,255,0.45)'
                : active === item.id ? 'var(--neon-cyan)' : 'rgba(180,220,220,0.35)',
              background: active === item.id
                ? item.admin ? 'rgba(191,0,255,0.07)' : 'rgba(0,255,255,0.06)'
                : 'transparent',
              borderBottom: active === item.id
                ? item.admin ? '1px solid var(--neon-purple)' : '1px solid var(--neon-cyan)'
                : '1px solid transparent',
              fontSize: '0.65rem',
            }}
          >
            <Icon name={item.icon} size={11} />
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full animate-pulse-neon" style={{ background: 'var(--neon-green)', boxShadow: '0 0 5px var(--neon-green)' }} />
        <span className="font-mono-custom" style={{ color: 'rgba(0,255,255,0.4)', fontSize: '0.65rem' }}>v2026.1.0 STABLE</span>
      </div>
    </nav>
  );
}

// ─── HOME ──────────────────────────────────────────────────────────────────────
function HomeSection({ setActive }: { setActive: (s: Section) => void }) {
  const [tick, setTick] = useState(true);
  const [typed, setTyped] = useState('');
  const fullText = 'СИСТЕМА ИНИЦИАЛИЗИРОВАНА — NeuroBuilder Pro v2026.1.0';
  useEffect(() => {
    const t = setInterval(() => setTick(v => !v), 500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      setTyped(fullText.slice(0, i + 1));
      i++;
      if (i >= fullText.length) clearInterval(t);
    }, 40);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center pt-14 px-6">
      <div className="text-center mb-14 max-w-4xl">
        <div className="font-mono-custom text-xs mb-8 flex items-center justify-center gap-2 h-5" style={{ color: 'rgba(0,255,255,0.5)' }}>
          <span style={{ color: 'var(--neon-green)' }}>&gt;_</span>
          <span>{typed}</span>
          <span className="animate-blink" style={{ color: 'var(--neon-green)' }}>{tick ? '█' : '\u00a0'}</span>
        </div>

        <h1
          className="font-orbitron font-black mb-3 glitch-text leading-none"
          data-text="NEUROBUILDER PRO"
          style={{ fontSize: 'clamp(2.8rem, 7vw, 5.5rem)', color: 'var(--neon-cyan)', textShadow: '0 0 40px rgba(0,255,255,0.5), 0 0 100px rgba(0,255,255,0.15)' }}
        >
          NEUROBUILDER PRO
        </h1>

        <div className="font-orbitron font-light mb-10" style={{ fontSize: 'clamp(0.8rem, 2vw, 1.1rem)', color: 'var(--neon-purple)', letterSpacing: '0.35em', textShadow: '0 0 20px rgba(191,0,255,0.5)' }}>
          ИНТЕГРАЦИЯ ФРИА «АЛИСА» · ВЕРСИЯ 2026
        </div>

        <p className="font-roboto text-base mb-10 max-w-2xl mx-auto leading-relaxed" style={{ color: 'rgba(180,220,220,0.65)' }}>
          Профессиональная платформа для создания ИИ-приложений с локальным ассистентом «Алиса».
          Поддержка Windows, Linux и macOS. Интеграция с GitHub, GitLab и фондом ФРИА «Алиса».
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap mb-4">
          <a href="/builder" className="neon-btn font-orbitron tracking-widest flex items-center gap-2 px-7 py-3 text-xs"
            style={{ borderRadius: 2, background: 'linear-gradient(135deg,rgba(0,255,255,0.18),rgba(191,0,255,0.18))', border: '1px solid var(--neon-cyan)', color: 'var(--neon-cyan)', boxShadow: '0 0 24px rgba(0,255,255,0.25)', textDecoration: 'none' }}>
            <Icon name="Layout" size={14} /> ОТКРЫТЬ КОНСТРУКТОР
          </a>
          <button onClick={() => setActive('download')} className="neon-btn neon-btn-primary px-7 py-3 text-xs font-orbitron tracking-widest flex items-center gap-2" style={{ borderRadius: 2 }}>
            <Icon name="Download" size={14} /> СКАЧАТЬ v2026.1.0
          </button>
        </div>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <button onClick={() => setActive('install')} className="neon-btn px-6 py-2.5 text-xs flex items-center gap-2" style={{ borderRadius: 2 }}>
            <Icon name="Terminal" size={13} /> УСТАНОВКА
          </button>
          <button onClick={() => setActive('docs')} className="neon-btn neon-btn-purple px-6 py-2.5 text-xs flex items-center gap-2" style={{ borderRadius: 2 }}>
            <Icon name="FileText" size={13} /> ДОКУМЕНТАЦИЯ
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-5xl mb-10">
        {[
          { icon: 'Brain', label: 'ИИ-ассистент', value: '«Алиса» локально', color: 'cyan' },
          { icon: 'Shield', label: 'Учредитель', value: 'Николаев В.В.', color: 'purple' },
          { icon: 'Monitor', label: 'Платформы', value: 'Win / Linux / macOS', color: 'cyan' },
          { icon: 'GitBranch', label: 'Интеграции', value: 'GitHub · GitLab · VS Code', color: 'purple' },
        ].map((item, i) => (
          <div key={item.label} className="card-cyber p-4 text-center" style={{ borderRadius: 2, animationDelay: `${i * 0.1}s` }}>
            <Icon name={item.icon} size={20} className={`mx-auto mb-2 ${item.color === 'cyan' ? 'neon-text-cyan' : 'neon-text-purple'}`} />
            <div className="font-mono-custom mb-1" style={{ color: 'rgba(0,255,255,0.35)', fontSize: '0.6rem' }}>{item.label}</div>
            <div className="font-orbitron text-xs font-bold" style={{ color: item.color === 'cyan' ? 'var(--neon-cyan)' : 'var(--neon-purple)' }}>{item.value}</div>
          </div>
        ))}
      </div>

      <div className="w-full max-w-5xl card-cyber p-5" style={{ borderRadius: 2 }}>
        <div className="font-mono-custom text-xs mb-4" style={{ color: 'rgba(0,255,255,0.4)' }}>// КОМПОНЕНТЫ ДИСТРИБУТИВА</div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { icon: 'Box', label: 'NeuroBuilder Pro', desc: 'Основной конструктор' },
            { icon: 'Brain', label: 'ИИ-модуль «Алиса»', desc: 'Локальная версия' },
            { icon: 'Heart', label: 'Fund Module', desc: 'Интеграция с ФРИА' },
            { icon: 'Plug', label: 'Интеграции', desc: 'GitHub, GitLab, VS Code' },
            { icon: 'BookOpen', label: 'Документация', desc: 'Руководства и API' },
          ].map(c => (
            <div key={c.label} className="flex items-start gap-2 p-3" style={{ background: 'rgba(0,255,255,0.03)', border: '1px solid rgba(0,255,255,0.08)', borderRadius: 2 }}>
              <Icon name={c.icon} size={14} className="neon-text-cyan flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-orbitron font-bold" style={{ color: 'rgba(180,220,220,0.85)', fontSize: '0.65rem' }}>{c.label}</div>
                <div className="font-roboto" style={{ color: 'rgba(180,220,220,0.4)', fontSize: '0.65rem' }}>{c.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── DOWNLOAD ─────────────────────────────────────────────────────────────────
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
    let p = 0;
    intervalRef.current = setInterval(() => {
      p += Math.random() * 3.5 + 0.8;
      if (p >= 100) {
        p = 100;
        clearInterval(intervalRef.current!);
        setDownloading(false);
        setDone(true);
      }
      setProgress(Math.round(p));
    }, 100);
  };

  const reset = () => { setDone(false); setProgress(0); };

  const getFile = () => {
    const map: Record<string, string> = {
      Windows: 'NeuroBuilder_Pro_Setup_2026.exe',
      Linux: 'neurobuilder_pro_2026.tar.gz',
      macOS: 'neurobuilder_pro_2026.dmg',
    };
    return map[selectedOS];
  };

  return (
    <div className="min-h-screen pt-20 px-6 pb-12">
      <div className="max-w-5xl mx-auto">
        <SectionHeader title="ЗАГРУЗКА" sub="Выберите версию и операционную систему" />

        <div className="mb-8">
          <Label>// ВЕРСИЯ</Label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {VERSIONS.map(v => (
              <button
                key={v.id}
                onClick={() => { setSelectedVersion(v.id); setDone(false); setProgress(0); }}
                className="card-cyber text-left p-5 transition-all duration-200"
                style={{
                  borderRadius: 2,
                  border: selectedVersion === v.id ? `1px solid ${colorMap[v.badgeColor]}` : '1px solid rgba(26,48,64,0.7)',
                  boxShadow: selectedVersion === v.id ? `0 0 18px ${v.badgeColor === 'cyan' ? 'rgba(0,255,255,0.1)' : v.badgeColor === 'purple' ? 'rgba(191,0,255,0.1)' : 'rgba(0,255,136,0.1)'}` : 'none',
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-orbitron text-sm font-black" style={{ color: colorMap[v.badgeColor] }}>{v.label}</span>
                  <span className="font-mono-custom px-2 py-0.5" style={{ border: `1px solid ${colorMap[v.badgeColor]}`, color: colorMap[v.badgeColor], opacity: 0.75, fontSize: '0.6rem' }}>{v.badge}</span>
                </div>
                <p className="font-roboto text-xs mb-3" style={{ color: 'rgba(180,220,220,0.5)' }}>{v.desc}</p>
                <div className="flex justify-between mb-3">
                  <span className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.4)' }}>{v.size}</span>
                  <span className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.3)' }}>{v.version}</span>
                </div>
                <ul className="space-y-1">
                  {v.features.map(f => (
                    <li key={f} className="flex items-center gap-2 font-roboto text-xs" style={{ color: 'rgba(180,220,220,0.55)' }}>
                      <Icon name="ChevronRight" size={9} className="neon-text-cyan flex-shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>
        </div>

        <div className="card-cyber p-6 mb-5" style={{ borderRadius: 2 }}>
          <Label>// ОПЕРАЦИОННАЯ СИСТЕМА</Label>
          <div className="flex gap-2 mb-5">
            {['Windows', 'Linux', 'macOS'].map(os => (
              <button key={os} onClick={() => { setSelectedOS(os); setDone(false); setProgress(0); }}
                className="px-5 py-2 font-orbitron text-xs tracking-wider transition-all duration-200"
                style={{ border: `1px solid ${selectedOS === os ? 'var(--neon-cyan)' : 'rgba(26,48,64,0.8)'}`, background: selectedOS === os ? 'rgba(0,255,255,0.07)' : 'transparent', color: selectedOS === os ? 'var(--neon-cyan)' : 'rgba(180,220,220,0.35)', borderRadius: 2 }}
              >{os}</button>
            ))}
          </div>

          <div className="flex items-center gap-3 p-3.5 mb-5 font-mono-custom text-xs" style={{ background: 'rgba(0,0,0,0.45)', border: '1px solid rgba(26,48,64,0.8)', borderRadius: 2 }}>
            <Icon name="File" size={13} className="neon-text-cyan flex-shrink-0" />
            <span style={{ color: 'var(--neon-green)' }}>{getFile()}</span>
            <span style={{ color: 'rgba(0,255,255,0.3)' }}>· {version.size}</span>
          </div>

          {!done ? (
            <button onClick={startDownload} disabled={downloading}
              className="w-full py-3.5 font-orbitron text-xs tracking-widest flex items-center justify-center gap-3 transition-all duration-200"
              style={{ border: '1px solid var(--neon-cyan)', background: downloading ? 'rgba(0,255,255,0.03)' : 'rgba(0,255,255,0.09)', color: 'var(--neon-cyan)', boxShadow: downloading ? 'none' : '0 0 16px rgba(0,255,255,0.15)', borderRadius: 2, cursor: downloading ? 'not-allowed' : 'pointer' }}
            >
              {downloading ? <><Icon name="Loader" size={14} className="animate-spin" /> ЗАГРУЗКА {progress}%</> : <><Icon name="Download" size={14} /> СКАЧАТЬ {version.label} ДЛЯ {selectedOS.toUpperCase()}</>}
            </button>
          ) : (
            <button onClick={reset}
              className="w-full py-3.5 font-orbitron text-xs tracking-widest flex items-center justify-center gap-3"
              style={{ border: '1px solid var(--neon-green)', background: 'rgba(0,255,136,0.07)', color: 'var(--neon-green)', borderRadius: 2 }}
            >
              <Icon name="CheckCircle" size={14} /> ФАЙЛ ПОЛУЧЕН — СКАЧАТЬ ПОВТОРНО
            </button>
          )}

          {(downloading || done) && (
            <div className="mt-4">
              <div className="flex justify-between mb-1.5">
                <span className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.4)' }}>{done ? 'ЗАВЕРШЕНО' : 'ПЕРЕДАЧА ДАННЫХ'}</span>
                <span className="font-mono-custom text-xs neon-text-cyan">{progress}%</span>
              </div>
              <div className="h-1" style={{ background: 'rgba(26,48,64,0.8)', borderRadius: 1 }}>
                <div className="h-full transition-all duration-100" style={{ width: `${progress}%`, background: done ? 'var(--neon-green)' : 'linear-gradient(90deg, var(--neon-cyan), var(--neon-purple))', boxShadow: done ? '0 0 6px var(--neon-green)' : '0 0 6px var(--neon-cyan)', borderRadius: 1 }} />
              </div>
            </div>
          )}
        </div>

        <div className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.2)' }}>
          SHA-256: a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2
        </div>
      </div>
    </div>
  );
}

// ─── INSTALL ──────────────────────────────────────────────────────────────────
function InstallSection() {
  const [os, setOs] = useState('Windows');
  const [copied, setCopied] = useState<string | null>(null);
  const steps = INSTALL_STEPS[os as keyof typeof INSTALL_STEPS];

  const copy = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(text);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div className="min-h-screen pt-20 px-6 pb-12">
      <div className="max-w-4xl mx-auto">
        <SectionHeader title="ИНСТРУКЦИЯ ПО УСТАНОВКЕ" sub="Пошаговое руководство для вашей операционной системы" />

        <div className="flex gap-2 mb-8">
          {['Windows', 'Linux', 'macOS'].map(o => (
            <button key={o} onClick={() => setOs(o)}
              className="px-6 py-2 font-orbitron text-xs tracking-wider transition-all duration-200"
              style={{ border: `1px solid ${os === o ? 'var(--neon-cyan)' : 'rgba(26,48,64,0.8)'}`, background: os === o ? 'rgba(0,255,255,0.07)' : 'transparent', color: os === o ? 'var(--neon-cyan)' : 'rgba(180,220,220,0.35)', borderRadius: 2 }}
            >{o}</button>
          ))}
        </div>

        <div className="space-y-4 mb-10">
          {steps.map((step, i) => (
            <div key={step.num} className="card-cyber p-5" style={{ borderRadius: 2, animationDelay: `${i * 0.06}s` }}>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center font-orbitron font-black text-sm" style={{ border: '1px solid rgba(0,255,255,0.3)', background: 'rgba(0,255,255,0.06)', color: 'var(--neon-cyan)', borderRadius: 2 }}>
                  {step.num}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-orbitron text-sm font-bold mb-1" style={{ color: 'rgba(180,220,220,0.9)' }}>{step.title}</div>
                  <p className="font-roboto text-sm mb-3" style={{ color: 'rgba(180,220,220,0.55)' }}>{step.desc}</p>

                  {step.sub && (
                    <div className="flex items-center justify-between p-2.5 mb-2 group cursor-pointer" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(26,48,64,0.8)', borderRadius: 2 }}
                      onClick={() => copy(step.sub!)}>
                      <span className="font-mono-custom text-xs" style={{ color: 'var(--neon-green)' }}>{step.sub}</span>
                      <Icon name={copied === step.sub ? 'Check' : 'Copy'} size={12} style={{ color: copied === step.sub ? 'var(--neon-green)' : 'rgba(0,255,255,0.3)' }} />
                    </div>
                  )}

                  {step.cmds.length > 0 && (
                    <div className="space-y-2">
                      {step.cmds.map(cmd => (
                        <div key={cmd} className="flex items-center justify-between p-2.5 cursor-pointer group" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(26,48,64,0.8)', borderRadius: 2 }}
                          onClick={() => copy(cmd)}>
                          <div className="flex items-center gap-2 min-w-0">
                            <span style={{ color: 'var(--neon-green)', flexShrink: 0 }}>$</span>
                            <span className="font-mono-custom text-xs truncate" style={{ color: 'rgba(180,220,220,0.75)' }}>{cmd}</span>
                          </div>
                          <Icon name={copied === cmd ? 'Check' : 'Copy'} size={12} className="flex-shrink-0 ml-2" style={{ color: copied === cmd ? 'var(--neon-green)' : 'rgba(0,255,255,0.25)' }} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card-cyber p-5 mb-6" style={{ borderRadius: 2, border: '1px solid rgba(191,0,255,0.2)' }}>
          <div className="flex items-start gap-3">
            <Icon name="Info" size={18} className="neon-text-purple flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-orbitron text-xs font-bold mb-2" style={{ color: 'var(--neon-purple)' }}>НАСТРОЙКА ФРИА «АЛИСА»</div>
              <div className="font-roboto text-sm space-y-1" style={{ color: 'rgba(180,220,220,0.65)' }}>
                <div>1. Откройте «Настройки» → «Фонд»</div>
                <div>2. Введите <span className="font-mono-custom" style={{ color: 'var(--neon-cyan)' }}>fria-alice-&#123;GUID&#125;</span></div>
                <div>3. Выберите платёжный шлюз (Stripe, ЮKassa и др.)</div>
                <div>4. Процент отчислений: <span style={{ color: 'var(--neon-cyan)' }}>49% (Pro / Enterprise)</span></div>
              </div>
            </div>
          </div>
        </div>

        <div className="card-cyber p-5" style={{ borderRadius: 2 }}>
          <div className="font-mono-custom text-xs mb-4" style={{ color: 'rgba(0,255,255,0.4)' }}>// СТРУКТУРА ФАЙЛОВ ПОСЛЕ УСТАНОВКИ</div>
          <div className="font-mono-custom text-xs space-y-0.5" style={{ lineHeight: '1.8' }}>
            {FILE_TREE.map((item, i) => (
              <div key={i} className="flex items-baseline gap-2" style={{ paddingLeft: `${item.depth * 20}px` }}>
                <span style={{ color: item.type === 'root' ? 'var(--neon-cyan)' : item.type === 'dir' ? 'rgba(0,255,255,0.6)' : 'rgba(180,220,220,0.55)' }}>
                  {item.depth > 0 && <span style={{ color: 'rgba(0,255,255,0.15)' }}>{'├── '}</span>}
                  {item.name}
                </span>
                {item.comment && <span style={{ color: 'rgba(0,255,255,0.25)', fontSize: '0.65rem' }}># {item.comment}</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── DOCS ─────────────────────────────────────────────────────────────────────
function DocsSection() {
  return (
    <div className="min-h-screen pt-20 px-6 pb-12">
      <div className="max-w-5xl mx-auto">
        <SectionHeader title="ДОКУМЕНТАЦИЯ" sub="Руководства, API Reference и лицензионные условия" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
          {DOC_SECTIONS.map(doc => (
            <div key={doc.file} className="card-cyber p-4 flex items-start gap-4 cursor-pointer group transition-all duration-200 hover:border-cyan-800" style={{ borderRadius: 2 }}>
              <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center" style={{ background: 'rgba(0,255,255,0.05)', border: '1px solid rgba(0,255,255,0.18)', borderRadius: 2 }}>
                <Icon name={doc.icon} size={16} className="neon-text-cyan" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-orbitron text-xs font-bold mb-1" style={{ color: 'rgba(180,220,220,0.88)' }}>{doc.title}</div>
                <div className="flex items-center gap-3">
                  <span className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.35)' }}>{doc.file}</span>
                  {doc.pages && <span className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.25)' }}>{doc.pages} стр.</span>}
                </div>
              </div>
              <Icon name="ExternalLink" size={12} style={{ color: 'rgba(0,255,255,0.25)', flexShrink: 0, marginTop: 2 }} />
            </div>
          ))}
        </div>

        <div className="card-cyber p-5 mb-6" style={{ borderRadius: 2 }}>
          <Label>// ЛИЦЕНЗИОННЫЕ ТАРИФЫ</Label>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(0,255,255,0.1)' }}>
                  {['Версия', 'Проекты', 'Экспорт', 'Отчисления в фонд', 'Особенности'].map(h => (
                    <th key={h} className="font-orbitron text-left py-2 pr-6 tracking-wider" style={{ color: 'rgba(0,255,255,0.5)', fontWeight: 500, fontSize: '0.65rem' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { v: 'Бесплатная', p: '3', exp: 'Нет', f: '0%', n: 'Базовые функции, без фонда', c: 'var(--neon-green)' },
                  { v: 'PRO', p: 'Безлимит', exp: 'Да', f: '49%', n: 'ИИ-ассистент, ФРИА', c: 'var(--neon-cyan)' },
                  { v: 'Enterprise', p: 'Безлимит', exp: 'Да', f: '49%', n: 'SSO, команды, SLA 99.9%', c: 'var(--neon-purple)' },
                ].map(row => (
                  <tr key={row.v} style={{ borderBottom: '1px solid rgba(26,48,64,0.4)' }}>
                    <td className="py-2.5 pr-6 font-orbitron font-bold text-xs" style={{ color: row.c }}>{row.v}</td>
                    <td className="py-2.5 pr-6 font-roboto text-xs" style={{ color: 'rgba(180,220,220,0.65)' }}>{row.p}</td>
                    <td className="py-2.5 pr-6 font-roboto text-xs" style={{ color: 'rgba(180,220,220,0.65)' }}>{row.exp}</td>
                    <td className="py-2.5 pr-6 font-roboto text-xs" style={{ color: 'rgba(180,220,220,0.65)' }}>{row.f}</td>
                    <td className="py-2.5 font-roboto text-xs" style={{ color: 'rgba(180,220,220,0.45)' }}>{row.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-cyber p-5" style={{ borderRadius: 2 }}>
          <Label>// АВТОМАТИЧЕСКИЕ ОБНОВЛЕНИЯ</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { icon: 'RefreshCw', title: 'Автоматически', desc: 'Включены по умолчанию, проверяются при каждом запуске' },
              { icon: 'Search', title: 'Вручную', desc: '«Справка» → «Проверить обновления» в меню приложения' },
            ].map(u => (
              <div key={u.title} className="flex items-start gap-3 p-3" style={{ background: 'rgba(0,255,255,0.02)', border: '1px solid rgba(0,255,255,0.07)', borderRadius: 2 }}>
                <Icon name={u.icon} size={16} className="neon-text-cyan flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-orbitron text-xs font-bold mb-1" style={{ color: 'rgba(180,220,220,0.8)' }}>{u.title}</div>
                  <div className="font-roboto text-xs" style={{ color: 'rgba(180,220,220,0.45)' }}>{u.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── REQUIREMENTS ─────────────────────────────────────────────────────────────
function RequirementsSection() {
  const [tab, setTab] = useState(0);
  const items = tab === 0 ? REQUIREMENTS.min : REQUIREMENTS.rec;

  return (
    <div className="min-h-screen pt-20 px-6 pb-12">
      <div className="max-w-4xl mx-auto">
        <SectionHeader title="СИСТЕМНЫЕ ТРЕБОВАНИЯ" sub="Проверьте соответствие вашего ПК перед установкой" />

        <div className="flex gap-2 mb-8">
          {['Минимальные', 'Рекомендуемые'].map((t, i) => (
            <button key={t} onClick={() => setTab(i)}
              className="px-6 py-2 font-orbitron text-xs tracking-wider transition-all duration-200"
              style={{ border: `1px solid ${tab === i ? 'var(--neon-cyan)' : 'rgba(26,48,64,0.8)'}`, background: tab === i ? 'rgba(0,255,255,0.07)' : 'transparent', color: tab === i ? 'var(--neon-cyan)' : 'rgba(180,220,220,0.35)', borderRadius: 2 }}
            >{t}</button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
          {items.map(item => (
            <div key={item.label} className="card-cyber p-4 flex items-start gap-4" style={{ borderRadius: 2 }}>
              <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center" style={{ background: 'rgba(0,255,255,0.04)', border: '1px solid rgba(0,255,255,0.14)', borderRadius: 2 }}>
                <Icon name={item.icon} size={15} className="neon-text-cyan" />
              </div>
              <div>
                <div className="font-orbitron text-xs mb-1 tracking-wider" style={{ color: 'rgba(0,255,255,0.45)' }}>{item.label.toUpperCase()}</div>
                <div className="font-roboto text-sm" style={{ color: 'rgba(180,220,220,0.82)' }}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="card-cyber p-5 mb-4" style={{ borderRadius: 2, border: '1px solid rgba(191,0,255,0.18)' }}>
          <div className="flex items-start gap-3">
            <Icon name="AlertTriangle" size={18} className="neon-text-purple flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-orbitron text-xs font-bold mb-2.5" style={{ color: 'var(--neon-purple)' }}>ПРЕДВАРИТЕЛЬНЫЕ ЗАВИСИМОСТИ</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {['Python 3.10+ — обязателен', 'Git 2.30+ — для интеграций', 'Docker 20.10+ — изолированная среда', 'Драйвер NVIDIA CUDA — ускорение ИИ'].map(dep => (
                  <div key={dep} className="flex items-center gap-2 font-roboto text-xs" style={{ color: 'rgba(180,220,220,0.65)' }}>
                    <Icon name="ChevronRight" size={11} className="neon-text-cyan flex-shrink-0" /> {dep}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card-cyber p-5" style={{ borderRadius: 2 }}>
          <Label>// ПОДДЕРЖИВАЕМЫЕ КОНФИГУРАЦИИ GPU</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {['NVIDIA RTX 30xx', 'NVIDIA RTX 40xx', 'NVIDIA GTX 16xx', 'AMD RX 6xxx+', 'Apple M1 / M2', 'Apple M3 / M4', 'Intel Arc A7xx', 'Без GPU (CPU)'].map(gpu => (
              <div key={gpu} className="p-2.5 text-center font-mono-custom text-xs" style={{ background: 'rgba(0,255,255,0.03)', border: '1px solid rgba(0,255,255,0.08)', borderRadius: 2, color: 'rgba(180,220,220,0.6)' }}>
                {gpu}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── TROUBLESHOOT ─────────────────────────────────────────────────────────────
function TroubleshootSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="min-h-screen pt-20 px-6 pb-12">
      <div className="max-w-4xl mx-auto">
        <SectionHeader title="УСТРАНЕНИЕ НЕПОЛАДОК" sub="Решения для наиболее распространённых проблем" />

        <div className="space-y-2 mb-10">
          {TROUBLESHOOT.map((item, i) => (
            <div key={i} className="card-cyber transition-all duration-200" style={{ borderRadius: 2, border: open === i ? '1px solid rgba(0,255,255,0.3)' : '1px solid rgba(26,48,64,0.7)' }}>
              <button className="w-full flex items-center gap-4 p-4 text-left" onClick={() => setOpen(open === i ? null : i)}>
                <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center" style={{ background: 'rgba(0,255,255,0.05)', border: '1px solid rgba(0,255,255,0.15)', borderRadius: 2 }}>
                  <Icon name={item.icon} size={14} className="neon-text-cyan" />
                </div>
                <span className="flex-1 font-roboto text-sm" style={{ color: 'rgba(180,220,220,0.8)' }}>{item.problem}</span>
                <Icon name={open === i ? 'ChevronUp' : 'ChevronDown'} size={14} style={{ color: 'rgba(0,255,255,0.4)', flexShrink: 0 }} />
              </button>
              {open === i && (
                <div className="px-4 pb-4 pt-0 flex items-start gap-3" style={{ borderTop: '1px solid rgba(0,255,255,0.08)' }}>
                  <Icon name="CheckCircle" size={14} className="neon-text-cyan flex-shrink-0 mt-0.5" style={{ marginLeft: '3rem' }} />
                  <p className="font-roboto text-sm" style={{ color: 'rgba(0,255,255,0.8)' }}>{item.solution}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card-cyber p-5" style={{ borderRadius: 2, border: '1px solid rgba(0,255,136,0.18)' }}>
            <div className="flex items-start gap-3">
              <Icon name="RefreshCw" size={18} style={{ color: 'var(--neon-green)', flexShrink: 0 }} />
              <div>
                <div className="font-orbitron text-xs font-bold mb-2" style={{ color: 'var(--neon-green)' }}>ПЕРЕУСТАНОВКА МОДУЛЯ</div>
                <div className="font-roboto text-xs space-y-1" style={{ color: 'rgba(180,220,220,0.6)' }}>
                  <div>1. Настройки → ИИ → «Удалить модель»</div>
                  <div>2. Настройки → ИИ → «Перезагрузить модель»</div>
                  <div>3. Дождитесь загрузки base_v1.bin (~5 ГБ)</div>
                </div>
              </div>
            </div>
          </div>

          <div className="card-cyber p-5" style={{ borderRadius: 2, border: '1px solid rgba(191,0,255,0.18)' }}>
            <div className="flex items-start gap-3">
              <Icon name="MessageCircle" size={18} className="neon-text-purple flex-shrink-0" />
              <div>
                <div className="font-orbitron text-xs font-bold mb-2" style={{ color: 'var(--neon-purple)' }}>ТЕХНИЧЕСКАЯ ПОДДЕРЖКА</div>
                <div className="font-roboto text-xs space-y-1" style={{ color: 'rgba(180,220,220,0.6)' }}>
                  <div>Сайт: www.neurobuilder.pro/support</div>
                  <div>Email: support@neurobuilder.pro</div>
                  <div>Логи: logs/install.log</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN LOGIN ──────────────────────────────────────────────────────────────
function AdminLogin({ onSuccess }: { onSuccess: (token: string) => void }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(ADMIN_AUTH_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password }),
      });
      const data = await res.json();
      if (data.ok) {
        sessionStorage.setItem('admin_token', data.token);
        onSuccess(data.token);
      } else {
        setError(data.error || 'Неверный логин или пароль');
      }
    } catch {
      setError('Ошибка соединения с сервером');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-14">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="w-14 h-14 mx-auto mb-5 flex items-center justify-center" style={{ background: 'rgba(0,255,255,0.07)', border: '1px solid rgba(0,255,255,0.3)', borderRadius: 3 }}>
            <Icon name="Lock" size={24} className="neon-text-cyan" />
          </div>
          <h2 className="font-orbitron text-lg font-bold neon-text-cyan tracking-widest mb-1">ADMIN ACCESS</h2>
          <p className="font-roboto text-xs" style={{ color: 'rgba(0,255,255,0.35)' }}>NeuroBuilder Pro · Панель управления</p>
        </div>

        <form onSubmit={submit} className="card-cyber p-7 space-y-4" style={{ borderRadius: 3 }}>
          <div>
            <div className="font-mono-custom text-xs mb-2" style={{ color: 'rgba(0,255,255,0.4)' }}>ЛОГИН</div>
            <input
              type="text"
              value={login}
              onChange={e => setLogin(e.target.value)}
              autoComplete="username"
              className="w-full px-4 py-3 font-roboto text-sm outline-none transition-all duration-200"
              style={{ background: 'rgba(0,0,0,0.45)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }}
              onFocus={e => e.target.style.borderColor = 'rgba(0,255,255,0.6)'}
              onBlur={e => e.target.style.borderColor = 'rgba(0,255,255,0.2)'}
            />
          </div>

          <div>
            <div className="font-mono-custom text-xs mb-2" style={{ color: 'rgba(0,255,255,0.4)' }}>ПАРОЛЬ</div>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full px-4 py-3 pr-11 font-roboto text-sm outline-none transition-all duration-200"
                style={{ background: 'rgba(0,0,0,0.45)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }}
                onFocus={e => e.target.style.borderColor = 'rgba(0,255,255,0.6)'}
                onBlur={e => e.target.style.borderColor = 'rgba(0,255,255,0.2)'}
              />
              <button type="button" onClick={() => setShowPass(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'rgba(0,255,255,0.35)' }}>
                <Icon name={showPass ? 'EyeOff' : 'Eye'} size={15} />
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 font-roboto text-xs" style={{ background: 'rgba(255,60,60,0.08)', border: '1px solid rgba(255,60,60,0.3)', borderRadius: 2, color: '#ff6060' }}>
              <Icon name="AlertCircle" size={13} />
              {error}
            </div>
          )}

          <button type="submit" disabled={loading || !login || !password}
            className="w-full py-3.5 font-orbitron text-xs tracking-widest flex items-center justify-center gap-2 transition-all duration-200 mt-2"
            style={{ border: '1px solid var(--neon-cyan)', background: loading ? 'rgba(0,255,255,0.03)' : 'rgba(0,255,255,0.1)', color: 'var(--neon-cyan)', borderRadius: 2, cursor: loading || !login || !password ? 'not-allowed' : 'pointer', opacity: !login || !password ? 0.5 : 1 }}
          >
            {loading ? <><Icon name="Loader" size={13} className="animate-spin" /> ПРОВЕРКА...</> : <><Icon name="LogIn" size={13} /> ВОЙТИ</>}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── ADMIN PANEL ──────────────────────────────────────────────────────────────
function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const stats = [
    { icon: 'Download', label: 'Скачиваний', value: '—', color: 'cyan' },
    { icon: 'Users', label: 'Пользователей', value: '—', color: 'purple' },
    { icon: 'Heart', label: 'Взносы ФРИА', value: '—', color: 'green' },
    { icon: 'Activity', label: 'Активных лицензий', value: '—', color: 'cyan' },
  ];

  const actions = [
    { icon: 'Upload', label: 'Загрузить дистрибутив', desc: 'Добавить файлы для скачивания (Windows / Linux / macOS)', color: 'cyan' },
    { icon: 'Link', label: 'Настроить ссылки скачивания', desc: 'Указать прямые URL для каждой версии и ОС', color: 'cyan' },
    { icon: 'CreditCard', label: 'Платёжный шлюз', desc: 'Настроить Stripe, ЮKassa или другой шлюз для ФРИА', color: 'purple' },
    { icon: 'Bell', label: 'Уведомления', desc: 'Настроить оповещения о новых скачиваниях', color: 'purple' },
    { icon: 'RefreshCw', label: 'Выпустить обновление', desc: 'Опубликовать новую версию дистрибутива', color: 'green' },
    { icon: 'FileText', label: 'Редактировать документы', desc: 'Загрузить новые версии PDF-документации', color: 'green' },
  ];

  return (
    <div className="min-h-screen pt-20 px-6 pb-12">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-orbitron text-xl font-bold neon-text-cyan tracking-widest mb-1">ПАНЕЛЬ УПРАВЛЕНИЯ</h2>
            <div className="flex items-center gap-3">
              <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, var(--neon-cyan), transparent)' }} />
              <span className="font-roboto text-xs" style={{ color: 'rgba(0,255,255,0.4)' }}>NeuroBuilder Pro · Администратор</span>
            </div>
          </div>
          <button onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 font-orbitron text-xs tracking-wider transition-all duration-200"
            style={{ border: '1px solid rgba(255,60,60,0.35)', color: 'rgba(255,100,100,0.8)', borderRadius: 2 }}
          >
            <Icon name="LogOut" size={12} /> ВЫЙТИ
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {stats.map(s => (
            <div key={s.label} className="card-cyber p-4 text-center" style={{ borderRadius: 2 }}>
              <Icon name={s.icon} size={18} className={`mx-auto mb-2 ${s.color === 'cyan' ? 'neon-text-cyan' : s.color === 'purple' ? 'neon-text-purple' : ''}`} style={s.color === 'green' ? { color: 'var(--neon-green)' } : {}} />
              <div className="font-orbitron text-lg font-black mb-0.5" style={{ color: s.color === 'cyan' ? 'var(--neon-cyan)' : s.color === 'purple' ? 'var(--neon-purple)' : 'var(--neon-green)' }}>{s.value}</div>
              <div className="font-mono-custom" style={{ color: 'rgba(0,255,255,0.35)', fontSize: '0.6rem' }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div className="card-cyber p-5 mb-6" style={{ borderRadius: 2 }}>
          <div className="font-mono-custom text-xs mb-4" style={{ color: 'rgba(0,255,255,0.4)' }}>// ДЕЙСТВИЯ</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {actions.map(a => (
              <button key={a.label}
                className="flex items-start gap-3 p-4 text-left transition-all duration-200 group"
                style={{ background: 'rgba(0,0,0,0.25)', border: `1px solid ${a.color === 'cyan' ? 'rgba(0,255,255,0.12)' : a.color === 'purple' ? 'rgba(191,0,255,0.12)' : 'rgba(0,255,136,0.12)'}`, borderRadius: 2 }}
                onMouseEnter={e => (e.currentTarget.style.border = `1px solid ${a.color === 'cyan' ? 'rgba(0,255,255,0.35)' : a.color === 'purple' ? 'rgba(191,0,255,0.35)' : 'rgba(0,255,136,0.35)'}`)}
                onMouseLeave={e => (e.currentTarget.style.border = `1px solid ${a.color === 'cyan' ? 'rgba(0,255,255,0.12)' : a.color === 'purple' ? 'rgba(191,0,255,0.12)' : 'rgba(0,255,136,0.12)'}`)}
              >
                <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center mt-0.5" style={{ background: `rgba(${a.color === 'cyan' ? '0,255,255' : a.color === 'purple' ? '191,0,255' : '0,255,136'},0.07)`, border: `1px solid rgba(${a.color === 'cyan' ? '0,255,255' : a.color === 'purple' ? '191,0,255' : '0,255,136'},0.2)`, borderRadius: 2 }}>
                  <Icon name={a.icon} size={14} style={{ color: a.color === 'cyan' ? 'var(--neon-cyan)' : a.color === 'purple' ? 'var(--neon-purple)' : 'var(--neon-green)' }} />
                </div>
                <div>
                  <div className="font-orbitron text-xs font-bold mb-1" style={{ color: 'rgba(180,220,220,0.85)' }}>{a.label}</div>
                  <div className="font-roboto text-xs" style={{ color: 'rgba(180,220,220,0.4)' }}>{a.desc}</div>
                </div>
                <Icon name="ArrowRight" size={12} className="ml-auto flex-shrink-0 self-center" style={{ color: 'rgba(0,255,255,0.25)' }} />
              </button>
            ))}
          </div>
        </div>

        <div className="card-cyber p-5" style={{ borderRadius: 2 }}>
          <div className="font-mono-custom text-xs mb-4" style={{ color: 'rgba(0,255,255,0.4)' }}>// СИСТЕМНЫЙ ЖУРНАЛ</div>
          <div className="font-mono-custom text-xs space-y-1.5" style={{ lineHeight: '1.6' }}>
            {[
              { time: '2026-04-26 10:00:01', msg: 'NeuroBuilder Pro v2026.1.0 — сборка завершена', c: 'var(--neon-green)' },
              { time: '2026-04-26 10:00:05', msg: 'Учредитель: Николаев В.В. — лицензия активна', c: 'var(--neon-cyan)' },
              { time: '2026-04-26 10:00:08', msg: 'Модуль ФРИА «Алиса» — подключён', c: 'var(--neon-cyan)' },
              { time: '2026-04-26 10:00:12', msg: 'Интеграции: GitHub, GitLab, VS Code — OK', c: 'var(--neon-cyan)' },
              { time: '2026-04-26 10:00:15', msg: 'Система готова к работе', c: 'var(--neon-green)' },
            ].map((log, i) => (
              <div key={i} className="flex items-start gap-3">
                <span style={{ color: 'rgba(0,255,255,0.25)', flexShrink: 0 }}>{log.time}</span>
                <span style={{ color: log.c }}>{log.msg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN SECTION ────────────────────────────────────────────────────────────
function AdminSection() {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem('admin_token'));

  const logout = () => {
    sessionStorage.removeItem('admin_token');
    setToken(null);
  };

  if (!token) return <AdminLogin onSuccess={setToken} />;
  return <AdminPanel onLogout={logout} />;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function SectionHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-8">
      <h2 className="font-orbitron text-xl font-bold mb-1 neon-text-cyan tracking-widest">{title}</h2>
      <div className="flex items-center gap-3">
        <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, var(--neon-cyan), transparent)' }} />
        <span className="font-roboto text-xs" style={{ color: 'rgba(0,255,255,0.4)' }}>{sub}</span>
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="font-mono-custom text-xs mb-3" style={{ color: 'rgba(0,255,255,0.4)' }}>{children}</div>;
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
const Index = () => {
  const [active, setActive] = useState<Section>('home');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--dark-bg)' }}>
      <div className="scanline" />
      <NavBar active={active} setActive={setActive} />
      {active === 'home' && <HomeSection setActive={setActive} />}
      {active === 'download' && <DownloadSection />}
      {active === 'install' && <InstallSection />}
      {active === 'docs' && <DocsSection />}
      {active === 'requirements' && <RequirementsSection />}
      {active === 'troubleshoot' && <TroubleshootSection />}
      {active === 'admin' && <AdminSection />}
    </div>
  );
};

export default Index;