import { useState, useRef, useCallback } from 'react';
import Icon from '@/components/ui/icon';

// ─── TYPES ────────────────────────────────────────────────────────────────────
type BlockType = 'heading' | 'text' | 'button' | 'image' | 'divider' | 'card' | 'input' | 'columns';

interface Block {
  id: string;
  type: BlockType;
  content: string;
  props: Record<string, string>;
}

type Tab = 'blocks' | 'chat' | 'code';

const BLOCK_PALETTE: { type: BlockType; icon: string; label: string; color: string }[] = [
  { type: 'heading', icon: 'Heading1', label: 'Заголовок', color: 'cyan' },
  { type: 'text', icon: 'AlignLeft', label: 'Текст', color: 'cyan' },
  { type: 'button', icon: 'MousePointer', label: 'Кнопка', color: 'purple' },
  { type: 'input', icon: 'FormInput', label: 'Поле ввода', color: 'purple' },
  { type: 'image', icon: 'Image', label: 'Картинка', color: 'green' },
  { type: 'card', icon: 'Square', label: 'Карточка', color: 'green' },
  { type: 'divider', icon: 'Minus', label: 'Разделитель', color: 'cyan' },
  { type: 'columns', icon: 'Columns', label: '2 колонки', color: 'purple' },
];

const CHAT_SUGGESTIONS = [
  'Добавь кнопку «Скачать»',
  'Сделай заголовок синего цвета',
  'Добавь форму обратной связи',
  'Создай секцию с карточками',
  'Добавь разделитель между блоками',
];

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function defaultBlock(type: BlockType): Block {
  const defaults: Record<BlockType, Partial<Block>> = {
    heading: { content: 'Заголовок страницы', props: { size: '2xl', align: 'left' } },
    text: { content: 'Введите текст здесь. Это параграф с описанием.', props: { align: 'left' } },
    button: { content: 'Нажмите меня', props: { variant: 'primary', align: 'left' } },
    image: { content: '', props: { src: 'https://via.placeholder.com/400x200/0a1020/00ffff?text=IMAGE', alt: 'Изображение' } },
    divider: { content: '', props: {} },
    card: { content: 'Карточка с содержимым', props: { title: 'Заголовок карточки' } },
    input: { content: '', props: { placeholder: 'Введите значение...', label: 'Поле' } },
    columns: { content: 'Левая колонка|Правая колонка', props: {} },
  };
  return { id: uid(), type, content: defaults[type].content ?? '', props: defaults[type].props ?? {} };
}

function renderBlockHTML(block: Block): string {
  switch (block.type) {
    case 'heading': return `<h2 style="font-size:1.8rem;font-weight:bold;margin:0 0 12px;text-align:${block.props.align || 'left'}">${block.content}</h2>`;
    case 'text': return `<p style="margin:0 0 12px;line-height:1.7;text-align:${block.props.align || 'left'}">${block.content}</p>`;
    case 'button': return `<button style="padding:10px 24px;background:#00ffff;color:#060a0f;border:none;font-weight:bold;cursor:pointer;border-radius:3px">${block.content}</button>`;
    case 'image': return `<img src="${block.props.src}" alt="${block.props.alt}" style="max-width:100%;border-radius:4px;display:block;margin:0 0 12px"/>`;
    case 'divider': return `<hr style="border:none;border-top:1px solid #1a3040;margin:16px 0"/>`;
    case 'card': return `<div style="border:1px solid #1a3040;border-radius:4px;padding:16px;margin:0 0 12px;background:#0a1020"><strong style="display:block;margin-bottom:8px">${block.props.title}</strong>${block.content}</div>`;
    case 'input': return `<div style="margin:0 0 12px"><label style="display:block;margin-bottom:4px;font-size:0.85rem">${block.props.label}</label><input placeholder="${block.props.placeholder}" style="width:100%;padding:8px 12px;border:1px solid #1a3040;background:#060a0f;color:#fff;border-radius:3px;box-sizing:border-box"/></div>`;
    case 'columns': {
      const [left, right] = block.content.split('|');
      return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:0 0 12px"><div style="padding:12px;border:1px solid #1a3040;border-radius:4px">${left}</div><div style="padding:12px;border:1px solid #1a3040;border-radius:4px">${right}</div></div>`;
    }
    default: return '';
  }
}

// ─── BLOCK PREVIEW ────────────────────────────────────────────────────────────
function BlockPreview({ block, selected, onClick, onDelete, onMoveUp, onMoveDown }: {
  block: Block; selected: boolean; onClick: () => void;
  onDelete: () => void; onMoveUp: () => void; onMoveDown: () => void;
}) {
  const render = () => {
    switch (block.type) {
      case 'heading':
        return <div className="font-orbitron font-bold" style={{ fontSize: 'clamp(1.1rem,3vw,1.6rem)', color: 'rgba(180,220,220,0.95)', textAlign: block.props.align as 'left' | 'center' | 'right' || 'left' }}>{block.content}</div>;
      case 'text':
        return <p className="font-roboto text-sm leading-relaxed" style={{ color: 'rgba(180,220,220,0.7)', textAlign: block.props.align as 'left' | 'center' | 'right' || 'left' }}>{block.content}</p>;
      case 'button':
        return <button className="font-orbitron text-xs tracking-wider px-5 py-2.5" style={{ background: 'rgba(0,255,255,0.12)', border: '1px solid var(--neon-cyan)', color: 'var(--neon-cyan)', borderRadius: 2 }}>{block.content}</button>;
      case 'image':
        return <div className="w-full h-32 flex items-center justify-center font-mono-custom text-xs" style={{ background: 'rgba(0,255,255,0.04)', border: '1px dashed rgba(0,255,255,0.2)', borderRadius: 2, color: 'rgba(0,255,255,0.4)' }}><Icon name="Image" size={20} className="mr-2" /> {block.props.alt}</div>;
      case 'divider':
        return <div className="w-full h-px" style={{ background: 'rgba(0,255,255,0.15)' }} />;
      case 'card':
        return <div className="p-4" style={{ background: 'rgba(0,255,255,0.03)', border: '1px solid rgba(0,255,255,0.12)', borderRadius: 2 }}>
          <div className="font-orbitron text-xs font-bold mb-2 neon-text-cyan">{block.props.title}</div>
          <div className="font-roboto text-xs" style={{ color: 'rgba(180,220,220,0.6)' }}>{block.content}</div>
        </div>;
      case 'input':
        return <div>
          <div className="font-mono-custom text-xs mb-1" style={{ color: 'rgba(0,255,255,0.5)' }}>{block.props.label}</div>
          <div className="px-3 py-2 font-roboto text-xs" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,255,0.2)', borderRadius: 2, color: 'rgba(180,220,220,0.4)' }}>{block.props.placeholder}</div>
        </div>;
      case 'columns': {
        const [left, right] = block.content.split('|');
        return <div className="grid grid-cols-2 gap-3">
          <div className="p-3 font-roboto text-xs" style={{ border: '1px solid rgba(0,255,255,0.12)', borderRadius: 2, color: 'rgba(180,220,220,0.6)' }}>{left}</div>
          <div className="p-3 font-roboto text-xs" style={{ border: '1px solid rgba(0,255,255,0.12)', borderRadius: 2, color: 'rgba(180,220,220,0.6)' }}>{right}</div>
        </div>;
      }
      default: return null;
    }
  };

  return (
    <div
      onClick={onClick}
      className="relative group transition-all duration-150 cursor-pointer p-3 mb-2"
      style={{
        border: selected ? '1px solid var(--neon-cyan)' : '1px solid rgba(26,48,64,0.6)',
        background: selected ? 'rgba(0,255,255,0.04)' : 'transparent',
        borderRadius: 3,
        boxShadow: selected ? '0 0 12px rgba(0,255,255,0.1)' : 'none',
      }}
    >
      {render()}
      <div className={`absolute top-1.5 right-1.5 flex gap-1 transition-opacity duration-150 ${selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
        <button onClick={e => { e.stopPropagation(); onMoveUp(); }} className="w-5 h-5 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(0,255,255,0.3)', borderRadius: 2 }}>
          <Icon name="ChevronUp" size={10} style={{ color: 'var(--neon-cyan)' }} />
        </button>
        <button onClick={e => { e.stopPropagation(); onMoveDown(); }} className="w-5 h-5 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(0,255,255,0.3)', borderRadius: 2 }}>
          <Icon name="ChevronDown" size={10} style={{ color: 'var(--neon-cyan)' }} />
        </button>
        <button onClick={e => { e.stopPropagation(); onDelete(); }} className="w-5 h-5 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(255,60,60,0.4)', borderRadius: 2 }}>
          <Icon name="X" size={10} style={{ color: '#ff6060' }} />
        </button>
      </div>
    </div>
  );
}

// ─── BLOCK EDITOR ─────────────────────────────────────────────────────────────
function BlockEditor({ block, onChange }: { block: Block; onChange: (b: Block) => void }) {
  const update = (key: string, val: string) => onChange({ ...block, props: { ...block.props, [key]: val } });
  const updateContent = (val: string) => onChange({ ...block, content: val });

  return (
    <div className="space-y-3">
      <div className="font-mono-custom text-xs mb-3" style={{ color: 'rgba(0,255,255,0.4)' }}>// РЕДАКТОР БЛОКА · {block.type.toUpperCase()}</div>

      {['heading', 'text', 'button'].includes(block.type) && (
        <div>
          <div className="font-mono-custom text-xs mb-1.5" style={{ color: 'rgba(0,255,255,0.4)' }}>ТЕКСТ</div>
          <textarea
            value={block.content}
            onChange={e => updateContent(e.target.value)}
            rows={block.type === 'text' ? 4 : 2}
            className="w-full px-3 py-2 font-roboto text-xs resize-none outline-none"
            style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }}
          />
        </div>
      )}

      {block.type === 'card' && (
        <>
          <div>
            <div className="font-mono-custom text-xs mb-1.5" style={{ color: 'rgba(0,255,255,0.4)' }}>ЗАГОЛОВОК</div>
            <input value={block.props.title} onChange={e => update('title', e.target.value)} className="w-full px-3 py-2 font-roboto text-xs outline-none" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }} />
          </div>
          <div>
            <div className="font-mono-custom text-xs mb-1.5" style={{ color: 'rgba(0,255,255,0.4)' }}>СОДЕРЖИМОЕ</div>
            <textarea value={block.content} onChange={e => updateContent(e.target.value)} rows={3} className="w-full px-3 py-2 font-roboto text-xs resize-none outline-none" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }} />
          </div>
        </>
      )}

      {block.type === 'input' && (
        <>
          <div>
            <div className="font-mono-custom text-xs mb-1.5" style={{ color: 'rgba(0,255,255,0.4)' }}>ПОДПИСЬ</div>
            <input value={block.props.label} onChange={e => update('label', e.target.value)} className="w-full px-3 py-2 font-roboto text-xs outline-none" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }} />
          </div>
          <div>
            <div className="font-mono-custom text-xs mb-1.5" style={{ color: 'rgba(0,255,255,0.4)' }}>PLACEHOLDER</div>
            <input value={block.props.placeholder} onChange={e => update('placeholder', e.target.value)} className="w-full px-3 py-2 font-roboto text-xs outline-none" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }} />
          </div>
        </>
      )}

      {block.type === 'image' && (
        <>
          <div>
            <div className="font-mono-custom text-xs mb-1.5" style={{ color: 'rgba(0,255,255,0.4)' }}>URL КАРТИНКИ</div>
            <input value={block.props.src} onChange={e => update('src', e.target.value)} className="w-full px-3 py-2 font-roboto text-xs outline-none" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }} />
          </div>
          <div>
            <div className="font-mono-custom text-xs mb-1.5" style={{ color: 'rgba(0,255,255,0.4)' }}>ОПИСАНИЕ</div>
            <input value={block.props.alt} onChange={e => update('alt', e.target.value)} className="w-full px-3 py-2 font-roboto text-xs outline-none" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }} />
          </div>
        </>
      )}

      {block.type === 'columns' && (
        <>
          <div>
            <div className="font-mono-custom text-xs mb-1.5" style={{ color: 'rgba(0,255,255,0.4)' }}>ЛЕВАЯ КОЛОНКА</div>
            <input value={block.content.split('|')[0]} onChange={e => updateContent(`${e.target.value}|${block.content.split('|')[1] ?? ''}`)} className="w-full px-3 py-2 font-roboto text-xs outline-none" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }} />
          </div>
          <div>
            <div className="font-mono-custom text-xs mb-1.5" style={{ color: 'rgba(0,255,255,0.4)' }}>ПРАВАЯ КОЛОНКА</div>
            <input value={block.content.split('|')[1] ?? ''} onChange={e => updateContent(`${block.content.split('|')[0]}|${e.target.value}`)} className="w-full px-3 py-2 font-roboto text-xs outline-none" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }} />
          </div>
        </>
      )}

      {['heading', 'text'].includes(block.type) && (
        <div>
          <div className="font-mono-custom text-xs mb-1.5" style={{ color: 'rgba(0,255,255,0.4)' }}>ВЫРАВНИВАНИЕ</div>
          <div className="flex gap-2">
            {['left', 'center', 'right'].map(a => (
              <button key={a} onClick={() => update('align', a)}
                className="flex-1 py-1.5 font-orbitron text-xs tracking-wider transition-all"
                style={{ border: `1px solid ${block.props.align === a ? 'var(--neon-cyan)' : 'rgba(26,48,64,0.8)'}`, background: block.props.align === a ? 'rgba(0,255,255,0.08)' : 'transparent', color: block.props.align === a ? 'var(--neon-cyan)' : 'rgba(180,220,220,0.4)', borderRadius: 2 }}
              >{a === 'left' ? 'Лево' : a === 'center' ? 'Центр' : 'Право'}</button>
            ))}
          </div>
        </div>
      )}

      {block.type === 'divider' && (
        <div className="font-roboto text-xs" style={{ color: 'rgba(0,255,255,0.35)' }}>Горизонтальная линия-разделитель. Настроек нет.</div>
      )}
    </div>
  );
}

// ─── CHAT ─────────────────────────────────────────────────────────────────────
interface ChatMsg { role: 'user' | 'alice'; text: string; }

function ChatPanel({ onAddBlock }: { onAddBlock: (block: Block) => void }) {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: 'alice', text: 'Привет! Я Алиса — ИИ-ассистент NeuroBuilder. Опиши что хочешь добавить, и я помогу!' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const aliceRespond = (userText: string): { reply: string; block?: Block } => {
    const t = userText.toLowerCase();
    if (t.includes('кнопк')) return { reply: 'Добавляю кнопку на холст!', block: defaultBlock('button') };
    if (t.includes('заголов')) return { reply: 'Добавляю заголовок!', block: defaultBlock('heading') };
    if (t.includes('текст') || t.includes('абзац') || t.includes('параграф')) return { reply: 'Добавляю текстовый блок!', block: defaultBlock('text') };
    if (t.includes('картин') || t.includes('фото') || t.includes('изображ')) return { reply: 'Добавляю блок с картинкой!', block: defaultBlock('image') };
    if (t.includes('карточк')) return { reply: 'Добавляю карточку!', block: defaultBlock('card') };
    if (t.includes('поле') || t.includes('форм') || t.includes('ввод')) return { reply: 'Добавляю поле ввода!', block: defaultBlock('input') };
    if (t.includes('разделит') || t.includes('линия')) return { reply: 'Добавляю разделитель!', block: defaultBlock('divider') };
    if (t.includes('колонк') || t.includes('столбц')) return { reply: 'Добавляю блок с двумя колонками!', block: defaultBlock('columns') };
    if (t.includes('очист') || t.includes('удал все')) return { reply: 'Для очистки холста нажми кнопку «Очистить» над холстом.' };
    if (t.includes('скач') || t.includes('экспорт') || t.includes('html')) return { reply: 'Нажми кнопку «Экспорт HTML» в верхней панели — скачается готовый файл!' };
    return { reply: 'Я понимаю команды: добавь кнопку, заголовок, текст, картинку, карточку, поле ввода, разделитель, колонки. Попробуй!' };
  };

  const send = () => {
    if (!input.trim() || loading) return;
    const userMsg: ChatMsg = { role: 'user', text: input.trim() };
    setMessages(m => [...m, userMsg]);
    setInput('');
    setLoading(true);
    setTimeout(() => {
      const { reply, block } = aliceRespond(userMsg.text);
      setMessages(m => [...m, { role: 'alice', text: reply }]);
      if (block) onAddBlock(block);
      setLoading(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    }, 700);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 mb-3" style={{ maxHeight: 'calc(100vh - 280px)' }}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className="w-6 h-6 flex-shrink-0 flex items-center justify-center mt-0.5" style={{ background: msg.role === 'alice' ? 'rgba(191,0,255,0.15)' : 'rgba(0,255,255,0.1)', border: `1px solid ${msg.role === 'alice' ? 'rgba(191,0,255,0.4)' : 'rgba(0,255,255,0.3)'}`, borderRadius: 2 }}>
              <Icon name={msg.role === 'alice' ? 'Brain' : 'User'} size={12} style={{ color: msg.role === 'alice' ? 'var(--neon-purple)' : 'var(--neon-cyan)' }} />
            </div>
            <div className="max-w-[80%] px-3 py-2 font-roboto text-xs leading-relaxed" style={{ background: msg.role === 'alice' ? 'rgba(191,0,255,0.07)' : 'rgba(0,255,255,0.07)', border: `1px solid ${msg.role === 'alice' ? 'rgba(191,0,255,0.2)' : 'rgba(0,255,255,0.2)'}`, borderRadius: 2, color: 'rgba(180,220,220,0.85)' }}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2">
            <div className="w-6 h-6 flex-shrink-0 flex items-center justify-center" style={{ background: 'rgba(191,0,255,0.15)', border: '1px solid rgba(191,0,255,0.4)', borderRadius: 2 }}>
              <Icon name="Brain" size={12} style={{ color: 'var(--neon-purple)' }} />
            </div>
            <div className="px-3 py-2" style={{ background: 'rgba(191,0,255,0.07)', border: '1px solid rgba(191,0,255,0.2)', borderRadius: 2 }}>
              <span className="animate-pulse font-mono-custom text-xs" style={{ color: 'var(--neon-purple)' }}>Алиса думает...</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {CHAT_SUGGESTIONS.map(s => (
          <button key={s} onClick={() => { setInput(s); }}
            className="font-roboto text-xs px-2 py-1 transition-all"
            style={{ background: 'rgba(0,255,255,0.04)', border: '1px solid rgba(0,255,255,0.15)', color: 'rgba(0,255,255,0.6)', borderRadius: 2 }}
          >{s}</button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Напиши Алисе..."
          className="flex-1 px-3 py-2 font-roboto text-xs outline-none"
          style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,255,255,0.2)', color: 'rgba(180,220,220,0.9)', borderRadius: 2 }}
        />
        <button onClick={send} disabled={!input.trim() || loading}
          className="px-3 py-2 font-orbitron text-xs transition-all"
          style={{ background: 'rgba(191,0,255,0.12)', border: '1px solid var(--neon-purple)', color: 'var(--neon-purple)', borderRadius: 2, opacity: !input.trim() ? 0.5 : 1 }}
        >
          <Icon name="Send" size={14} />
        </button>
      </div>
    </div>
  );
}

// ─── CODE EDITOR ──────────────────────────────────────────────────────────────
function CodeEditor({ blocks, onApply }: { blocks: Block[]; onApply: (html: string) => void }) {
  const generated = blocks.map(renderBlockHTML).join('\n');
  const fullHTML = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>Мой проект — NeuroBuilder Pro</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: sans-serif; background: #060a0f; color: #b4dcdc; padding: 32px; max-width: 900px; margin: 0 auto; }
    h2 { color: #00ffff; }
    button { cursor: pointer; }
    input { color: #fff; }
  </style>
</head>
<body>
${generated}
</body>
</html>`;

  const [code, setCode] = useState(fullHTML);
  const [synced, setSynced] = useState(true);

  const handleChange = (val: string) => { setCode(val); setSynced(false); };

  const download = () => {
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'neurobuilder-project.html'; a.click();
    URL.revokeObjectURL(url);
  };

  // sync when blocks change
  if (synced && code !== fullHTML) setCode(fullHTML);

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between">
        <div className="font-mono-custom text-xs" style={{ color: 'rgba(0,255,255,0.4)' }}>// КОД СТРАНИЦЫ (HTML)</div>
        <div className="flex gap-2">
          <button onClick={() => { setCode(fullHTML); setSynced(true); }}
            className="flex items-center gap-1.5 px-3 py-1.5 font-orbitron text-xs transition-all"
            style={{ border: '1px solid rgba(0,255,255,0.3)', color: 'var(--neon-cyan)', borderRadius: 2 }}
          ><Icon name="RefreshCw" size={11} /> Синхронизировать</button>
          <button onClick={download}
            className="flex items-center gap-1.5 px-3 py-1.5 font-orbitron text-xs transition-all"
            style={{ border: '1px solid var(--neon-green)', background: 'rgba(0,255,136,0.08)', color: 'var(--neon-green)', borderRadius: 2 }}
          ><Icon name="Download" size={11} /> Скачать HTML</button>
        </div>
      </div>

      <textarea
        value={code}
        onChange={e => handleChange(e.target.value)}
        className="flex-1 font-mono-custom text-xs p-4 outline-none resize-none"
        style={{ background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(0,255,255,0.15)', color: 'rgba(180,220,220,0.8)', borderRadius: 2, minHeight: 400, lineHeight: 1.7 }}
        spellCheck={false}
      />

      <div className="font-roboto text-xs" style={{ color: 'rgba(0,255,255,0.3)' }}>
        {code.split('\n').length} строк · {code.length} символов
      </div>
    </div>
  );
}

// ─── BUILDER PAGE ─────────────────────────────────────────────────────────────
export default function Builder() {
  const [blocks, setBlocks] = useState<Block[]>([
    defaultBlock('heading'),
    defaultBlock('text'),
    defaultBlock('button'),
  ]);
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('blocks');
  const [dragOver, setDragOver] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const dragType = useRef<BlockType | null>(null);

  const addBlock = useCallback((block: Block) => {
    setBlocks(prev => [...prev, block]);
    setSelected(block.id);
  }, []);

  const updateBlock = (updated: Block) => setBlocks(prev => prev.map(b => b.id === updated.id ? updated : b));
  const deleteBlock = (id: string) => { setBlocks(prev => prev.filter(b => b.id !== id)); setSelected(null); };
  const moveBlock = (id: string, dir: -1 | 1) => {
    setBlocks(prev => {
      const idx = prev.findIndex(b => b.id === id);
      const next = idx + dir;
      if (next < 0 || next >= prev.length) return prev;
      const arr = [...prev];
      [arr[idx], arr[next]] = [arr[next], arr[idx]];
      return arr;
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (dragType.current) { addBlock(defaultBlock(dragType.current)); dragType.current = null; }
  };

  const selectedBlock = blocks.find(b => b.id === selected);

  const previewHTML = `<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"/><style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:sans-serif;background:#060a0f;color:#b4dcdc;padding:32px;max-width:900px;margin:0 auto}h2{color:#00ffff}button{cursor:pointer}input{color:#fff}</style></head><body>${blocks.map(renderBlockHTML).join('')}</body></html>`;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--dark-bg)', display: 'flex', flexDirection: 'column' }}>
      <div className="scanline" />

      {/* TOP BAR */}
      <div className="flex items-center justify-between px-5 py-2.5 flex-shrink-0" style={{ background: 'rgba(5,8,13,0.97)', borderBottom: '1px solid rgba(0,255,255,0.12)' }}>
        <div className="flex items-center gap-3">
          <a href="/" className="flex items-center gap-2 font-orbitron text-xs font-bold neon-text-cyan tracking-widest">
            <Icon name="Zap" size={14} /> NEUROBUILDER PRO
          </a>
          <span style={{ color: 'rgba(0,255,255,0.2)' }}>·</span>
          <span className="font-roboto text-xs" style={{ color: 'rgba(0,255,255,0.4)' }}>Конструктор</span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowPreview(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 font-orbitron text-xs transition-all"
            style={{ border: '1px solid rgba(0,255,255,0.3)', color: 'var(--neon-cyan)', borderRadius: 2 }}
          ><Icon name="Eye" size={12} /> Превью</button>
          <button onClick={() => { setBlocks([]); setSelected(null); }}
            className="flex items-center gap-1.5 px-3 py-1.5 font-orbitron text-xs transition-all"
            style={{ border: '1px solid rgba(255,60,60,0.3)', color: 'rgba(255,100,100,0.7)', borderRadius: 2 }}
          ><Icon name="Trash2" size={12} /> Очистить</button>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 48px)' }}>

        {/* LEFT PANEL */}
        <div className="flex-shrink-0 flex flex-col overflow-hidden" style={{ width: 260, borderRight: '1px solid rgba(0,255,255,0.1)', background: 'rgba(5,8,13,0.8)' }}>
          {/* TABS */}
          <div className="flex" style={{ borderBottom: '1px solid rgba(0,255,255,0.1)' }}>
            {([['blocks', 'Blocks', 'Layout'], ['chat', 'Алиса', 'Brain'], ['code', 'Код', 'Code']] as [Tab, string, string][]).map(([id, label, icon]) => (
              <button key={id} onClick={() => setTab(id)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 font-orbitron transition-all"
                style={{ fontSize: '0.6rem', color: tab === id ? 'var(--neon-cyan)' : 'rgba(180,220,220,0.3)', background: tab === id ? 'rgba(0,255,255,0.06)' : 'transparent', borderBottom: tab === id ? '1px solid var(--neon-cyan)' : '1px solid transparent' }}
              ><Icon name={icon} size={11} />{label}</button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {tab === 'blocks' && (
              <div>
                <div className="font-mono-custom text-xs mb-3" style={{ color: 'rgba(0,255,255,0.35)' }}>// ПЕРЕТАЩИ НА ХОЛСТ</div>
                <div className="grid grid-cols-2 gap-2 mb-5">
                  {BLOCK_PALETTE.map(b => (
                    <div
                      key={b.type}
                      draggable
                      onDragStart={() => { dragType.current = b.type; }}
                      onClick={() => addBlock(defaultBlock(b.type))}
                      className="flex flex-col items-center gap-1.5 p-3 cursor-pointer transition-all duration-150 select-none"
                      style={{ background: 'rgba(0,0,0,0.3)', border: `1px solid ${b.color === 'cyan' ? 'rgba(0,255,255,0.15)' : b.color === 'purple' ? 'rgba(191,0,255,0.15)' : 'rgba(0,255,136,0.15)'}`, borderRadius: 3 }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,255,255,0.06)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.3)')}
                    >
                      <Icon name={b.icon} size={16} style={{ color: b.color === 'cyan' ? 'var(--neon-cyan)' : b.color === 'purple' ? 'var(--neon-purple)' : 'var(--neon-green)' }} />
                      <span className="font-orbitron text-center" style={{ fontSize: '0.58rem', color: 'rgba(180,220,220,0.7)' }}>{b.label}</span>
                    </div>
                  ))}
                </div>

                {selectedBlock && (
                  <div className="mt-2">
                    <div style={{ borderTop: '1px solid rgba(0,255,255,0.1)', paddingTop: 12 }}>
                      <BlockEditor block={selectedBlock} onChange={updateBlock} />
                    </div>
                  </div>
                )}
                {!selectedBlock && (
                  <div className="text-center py-4 font-roboto text-xs" style={{ color: 'rgba(0,255,255,0.25)' }}>Кликни блок на холсте чтобы редактировать</div>
                )}
              </div>
            )}

            {tab === 'chat' && <ChatPanel onAddBlock={addBlock} />}
            {tab === 'code' && <CodeEditor blocks={blocks} onApply={() => {}} />}
          </div>
        </div>

        {/* CANVAS */}
        <div className="flex-1 overflow-y-auto p-6"
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          style={{ background: dragOver ? 'rgba(0,255,255,0.03)' : 'transparent', transition: 'background 0.2s' }}
        >
          {blocks.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full" style={{ color: 'rgba(0,255,255,0.2)' }}>
              <Icon name="Layout" size={48} className="mb-4 opacity-30" />
              <div className="font-orbitron text-sm mb-2">Холст пуст</div>
              <div className="font-roboto text-xs text-center max-w-xs">Перетащи блоки из панели слева или кликни на них, чтобы добавить</div>
            </div>
          )}

          <div className="max-w-3xl mx-auto">
            {blocks.map((block, i) => (
              <BlockPreview
                key={block.id}
                block={block}
                selected={selected === block.id}
                onClick={() => setSelected(block.id)}
                onDelete={() => deleteBlock(block.id)}
                onMoveUp={() => moveBlock(block.id, -1)}
                onMoveDown={() => moveBlock(block.id, 1)}
              />
            ))}
          </div>

          {dragOver && (
            <div className="max-w-3xl mx-auto mt-3 py-4 text-center font-orbitron text-xs" style={{ border: '2px dashed var(--neon-cyan)', borderRadius: 3, color: 'var(--neon-cyan)', opacity: 0.6 }}>
              Отпусти чтобы добавить блок
            </div>
          )}
        </div>
      </div>

      {/* PREVIEW MODAL */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex flex-col" style={{ background: 'rgba(0,0,0,0.92)' }}>
          <div className="flex items-center justify-between px-5 py-3 flex-shrink-0" style={{ borderBottom: '1px solid rgba(0,255,255,0.15)', background: 'rgba(5,8,13,0.98)' }}>
            <span className="font-orbitron text-xs neon-text-cyan tracking-widest">ПРЕВЬЮ СТРАНИЦЫ</span>
            <button onClick={() => setShowPreview(false)} className="flex items-center gap-2 font-orbitron text-xs px-3 py-1.5" style={{ border: '1px solid rgba(255,60,60,0.4)', color: 'rgba(255,100,100,0.8)', borderRadius: 2 }}>
              <Icon name="X" size={12} /> Закрыть
            </button>
          </div>
          <iframe
            srcDoc={previewHTML}
            className="flex-1 w-full border-0"
            title="preview"
            sandbox="allow-scripts"
          />
        </div>
      )}
    </div>
  );
}
