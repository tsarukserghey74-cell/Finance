import React, { useState, useEffect, useMemo } from 'react';
import {
  Home, Plus, TrendingUp, Target, MoreHorizontal, Settings,
  ArrowUpRight, ArrowDownRight, Trash2, X, Check, ChevronRight,
  ChevronLeft, Sparkles, Wallet, Briefcase, AlertTriangle, Flame
} from 'lucide-react';

const STORAGE_KEY = 'finance_premium_v2';

const INCOME_CATS = [
  'Зарплата', 'Премия', 'Фриланс', 'Трейдинг', 'Дивиденды',
  'Проценты/купоны', 'Криптовалюта', 'Аренда', 'Кешбэк', 'Подарок', 'Прочее'
];

const EXPENSE_CATS = [
  'Аренда жилья', 'Коммуналка', 'Интернет', 'Няня', 'Садик/школа',
  'Продукты', 'Кафе/рестораны', 'Доставка еды', 'Транспорт', 'Бензин',
  'Жене', 'Одежда', 'Медицина', 'Аптека', 'Спорт', 'Красота',
  'Развлечения', 'Путешествия', 'Связь', 'Подписки', 'Иммиграция',
  'Налоги', 'Страховка', 'Кредиты', 'Подарки', 'Благотворительность', 'Прочее'
];

const SETUPS = [
  'Breakout', 'Pullback', 'Reversal', 'Gap-and-Go', 'VWAP Bounce',
  'Opening Range', 'Trend', 'News', 'Scalp'
];

const SESSIONS = [
  'Pre-market', 'Open (9:30-10:30)', 'Mid-day', 'Close (15:00-16:00)', 'After-hours'
];

const MISTAKES = [
  '—', 'FOMO', 'Revenge', 'Без стопа', 'Передержал',
  'Вышел рано', 'Пересайз', 'Нарушил план'
];

const GOAL_ICONS = ['🗽', '🛡️', '🎓', '🌴', '🏠', '🚗', '💍', '✈️', '📚', '🎯'];

const DEFAULT_DATA = {
  user: { name: 'Алексей', initial: 'А' },
  settings: {
    currency: '$',
    deposit: 25000,
    riskPerTrade: 0.01,
    dailyLossLimit: 0.03,
    emergencyMonths: 6
  },
  transactions: [
    { id: 1, type: 'income', date: new Date().toISOString().split('T')[0], category: 'Зарплата', amount: 8500, description: 'Основная работа' },
    { id: 2, type: 'expense', date: new Date().toISOString().split('T')[0], category: 'Аренда жилья', amount: 2500, description: 'Квартира' },
    { id: 3, type: 'expense', date: new Date().toISOString().split('T')[0], category: 'Няня', amount: 2000, description: '' },
    { id: 4, type: 'expense', date: new Date().toISOString().split('T')[0], category: 'Продукты', amount: 180, description: 'Whole Foods' },
    { id: 5, type: 'income', date: new Date(Date.now() - 86400000).toISOString().split('T')[0], category: 'Трейдинг', amount: 245, description: 'Итог дня' }
  ],
  goals: [
    { id: 1, name: 'Переезд в США', icon: '🗽', target: 100000, saved: 15000, monthlyContrib: 2000, priority: 1 },
    { id: 2, name: 'Финансовая подушка', icon: '🛡️', target: 40000, saved: 12000, monthlyContrib: 1500, priority: 2 },
    { id: 3, name: 'Образование ребёнка', icon: '🎓', target: 60000, saved: 4500, monthlyContrib: 400, priority: 3 },
    { id: 4, name: 'Отпуск с семьёй', icon: '🌴', target: 8000, saved: 2500, monthlyContrib: 500, priority: 4 }
  ],
  trades: [
    { id: 1, date: new Date().toISOString().split('T')[0], entryTime: '09:35', exitTime: '09:52', ticker: 'TSLA', setup: 'Opening Range', session: 'Open (9:30-10:30)', side: 'Long', entry: 248.50, stop: 247.00, tp: 251.50, exit: 251.20, qty: 100, commission: 2, discipline: 5, mistake: '—', notes: 'По плану' },
    { id: 2, date: new Date().toISOString().split('T')[0], entryTime: '10:15', exitTime: '10:28', ticker: 'AAPL', setup: 'VWAP Bounce', session: 'Open (9:30-10:30)', side: 'Long', entry: 212.30, stop: 211.50, tp: 214.00, exit: 211.80, qty: 50, commission: 1, discipline: 3, mistake: 'Вышел рано', notes: '' },
    { id: 3, date: new Date().toISOString().split('T')[0], entryTime: '14:20', exitTime: '14:45', ticker: 'NVDA', setup: 'Pullback', session: 'Mid-day', side: 'Short', entry: 155.80, stop: 157.00, tp: 153.00, exit: 153.50, qty: 30, commission: 1.5, discipline: 4, mistake: '—', notes: '' }
  ],
  netWorth: {
    cash: 2000, bank: 8000, deposits: 4000, brokerage: 32000, crypto: 1500, realEstate: 0, car: 15000, other: 0,
    mortgage: 0, carLoan: 5000, creditCards: 1200, otherDebt: 0
  }
};

const fmt = (n) => {
  if (n === 0 || n === '' || n == null) return '$0';
  const neg = n < 0;
  const abs = Math.abs(n);
  const str = abs >= 1000 ? abs.toLocaleString('en-US', { maximumFractionDigits: 0 }) : abs.toFixed(2).replace(/\.00$/, '');
  return (neg ? '−$' : '$') + str;
};

const fmtShort = (n) => {
  const abs = Math.abs(n);
  if (abs >= 1000) {
    return (n < 0 ? '−$' : '$') + (abs / 1000).toFixed(abs >= 10000 ? 0 : 1) + 'k';
  }
  return fmt(n);
};

const todayStr = () => new Date().toISOString().split('T')[0];
const monthStr = () => new Date().toISOString().slice(0, 7);

export default function App() {
  const [tab, setTab] = useState('home');
  const [data, setData] = useState(null);
  const [showAdd, setShowAdd] = useState(null);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setData(JSON.parse(raw));
        return;
      }
    } catch (e) {}
    setData(DEFAULT_DATA);
  }, []);

  const save = async (newData) => {
    setData(newData);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    } catch (e) {
      console.error(e);
    }
  };

  const resetData = async () => {
    if (confirm('Удалить все данные и сбросить к демо?')) {
      await save(DEFAULT_DATA);
    }
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#faf8f3' }}>
        <div style={{ color: '#6b5d4a' }} className="animate-pulse font-serif italic text-lg">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#faf8f3', color: '#1a1612' }}>
      <div className="max-w-md mx-auto safe-bottom relative">
        {tab === 'home' && <Dashboard data={data} setTab={setTab} />}
        {tab === 'tx' && <Transactions data={data} save={save} onAdd={() => setShowAdd('tx')} setEditing={setEditing} />}
        {tab === 'trades' && <Trades data={data} save={save} onAdd={() => setShowAdd('trade')} />}
        {tab === 'goals' && <Goals data={data} save={save} setShowAdd={setShowAdd} />}
        {tab === 'more' && <More data={data} save={save} resetData={resetData} />}
      </div>

      {showAdd === 'tx' && <AddTxModal data={data} save={save} onClose={() => setShowAdd(null)} editing={null} />}
      {editing && <AddTxModal data={data} save={save} onClose={() => setEditing(null)} editing={editing} />}
      {showAdd === 'trade' && <AddTradeModal data={data} save={save} onClose={() => setShowAdd(null)} />}
      {typeof showAdd === 'number' && <AddToGoalModal data={data} save={save} onClose={() => setShowAdd(null)} goalId={showAdd} />}

      <BottomNav tab={tab} setTab={setTab} />
    </div>
  );
}

/* ============================== DASHBOARD ============================== */
function Dashboard({ data, setTab }) {
  const s = useMemo(() => computeStats(data), [data]);
  const america = data.goals.find(g => g.priority === 1) || data.goals[0];
  const today = new Date();
  const dayOfWeek = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'][today.getDay()];
  const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const dateStr = `${dayOfWeek}, ${today.getDate()} ${months[today.getMonth()]}`;

  const advice = useMemo(() => {
    if (s.savingsRate < 0.1) return { text: `Норма сбережений ${(s.savingsRate * 100).toFixed(0)}% — низко. Попробуй сократить переменные расходы.`, tone: 'warning' };
    if (america) {
      const add500 = Math.ceil((america.target - america.saved) / (america.monthlyContrib + 500));
      const current = Math.ceil((america.target - america.saved) / america.monthlyContrib);
      const saved = current - add500;
      if (saved > 0) return { text: `Если добавишь $500/мес к цели США — достигнешь на ${saved} мес раньше`, tone: 'tip' };
    }
    return { text: `Твоя норма сбережений ${(s.savingsRate * 100).toFixed(0)}% — отличный темп. Так держать.`, tone: 'tip' };
  }, [s, america]);

  return (
    <div>
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-sm" style={{ color: '#5a5550' }}>{dateStr}</div>
            <div className="font-serif text-2xl mt-0.5" style={{ color: '#1a1612' }}>
              Привет, <em className="italic" style={{ color: '#047857' }}>{data.user.name}</em>
            </div>
          </div>
          <button onClick={() => setTab('more')} className="w-10 h-10 rounded-full text-white font-serif text-base font-bold flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #d97706, #047857)' }}>
            {data.user.initial}
          </button>
        </div>
      </div>

      {/* HERO: America goal */}
      <div className="mx-4 mb-3 rounded-3xl p-5 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0a1628 0%, #1e293b 100%)' }}>
        <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(217,119,6,.22), transparent 70%)' }} />

        <div className="flex justify-between items-start relative">
          <div>
            <div className="text-[11px] font-semibold tracking-wider" style={{ color: '#fbbf24' }}>ГЛАВНАЯ ЦЕЛЬ</div>
            <div className="font-serif text-lg mt-0.5">{america.icon} {america.name}</div>
          </div>
          <div className="px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur border"
            style={{ background: 'rgba(255,255,255,.1)', borderColor: 'rgba(255,255,255,.15)', color: '#fbbf24' }}>
            {((america.saved / america.target) * 100).toFixed(0)}%
          </div>
        </div>

        <div className="font-serif mt-4" style={{ fontSize: '44px', letterSpacing: '-2.5px', lineHeight: 1 }}>
          ${Math.floor(america.saved / 1000)}
          <span style={{ color: 'rgba(255,255,255,.4)', fontSize: '26px', fontWeight: 300 }}>,{String(america.saved % 1000).padStart(3, '0')}</span>
        </div>
        <div className="text-xs mt-1.5" style={{ color: 'rgba(255,255,255,.65)' }}>
          из ${america.target.toLocaleString()} · осталось ${(america.target - america.saved).toLocaleString()}
        </div>

        <div className="mt-4 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,.1)' }}>
          <div className="h-full rounded-full"
            style={{
              width: `${Math.min(100, (america.saved / america.target) * 100)}%`,
              background: 'linear-gradient(90deg, #f59e0b, #fde68a)',
              boxShadow: '0 0 10px rgba(245,158,11,.5)'
            }} />
        </div>

        <div className="flex justify-between mt-2.5 text-[11px]">
          <span style={{ color: 'rgba(255,255,255,.6)' }}>При ${america.monthlyContrib.toLocaleString()} в месяц</span>
          <span className="font-semibold">≈ {monthsToGoal(america)} мес</span>
        </div>
      </div>

      {/* KPI row */}
      <div className="px-4 grid grid-cols-3 gap-2 mb-3">
        <KpiMini label="ДОХОД" value={fmtShort(s.incomeMonth)} sub={`↑${s.incomeGrowth}% · мес`} color="#047857" icon="↗" />
        <KpiMini label="РАСХОД" value={fmtShort(s.expenseMonth)} sub="↓8% · экономия" color="#1a1612" subColor="#047857" icon="↘" />
        <KpiMini
          label="ОТЛОЖЕНО"
          value={`${Math.round(s.savingsRate * 100)}%`}
          sub={s.savingsRate > 0.25 ? '🔥 огонь' : 'растём'}
          color="#047857"
          highlight
        />
      </div>

      {/* Smart advice */}
      <div className="mx-4 mb-3 rounded-2xl p-4 flex gap-3 items-center border"
        style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)', borderColor: '#fbbf24' }}>
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
          <Sparkles size={20} style={{ color: '#d97706' }} />
        </div>
        <div className="flex-1">
          <div className="text-[11px] font-bold tracking-wide" style={{ color: '#78350f' }}>СОВЕТ ДНЯ</div>
          <div className="text-xs font-medium leading-snug mt-0.5" style={{ color: '#1c1917' }}>
            {advice.text}
          </div>
        </div>
      </div>

      {/* Net worth */}
      <button onClick={() => setTab('more')} className="mx-4 w-auto bg-white rounded-2xl p-4 flex items-center gap-3 border text-left"
        style={{ borderColor: '#ebe5da', width: 'calc(100% - 2rem)', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#f5f0e8' }}>
          <Wallet size={20} style={{ color: '#1a1612' }} />
        </div>
        <div className="flex-1">
          <div className="text-[11px]" style={{ color: '#9e9891' }}>Общий капитал</div>
          <div className="font-serif text-xl" style={{ letterSpacing: '-0.8px', color: '#1a1612' }}>
            ${s.netWorth.toLocaleString()}
          </div>
        </div>
        <div className="px-2.5 py-1 rounded-full text-[11px] font-semibold" style={{ background: '#ecfdf5', color: '#047857' }}>
          +{((s.netGrowth / Math.max(s.netWorth - s.netGrowth, 1)) * 100).toFixed(1)}%
        </div>
      </button>

      {/* Recent transactions */}
      <div className="mt-4 px-4">
        <div className="flex justify-between items-center mb-2">
          <div className="text-[13px] font-semibold">Последние операции</div>
          <button onClick={() => setTab('tx')} className="text-xs font-medium flex items-center gap-0.5" style={{ color: '#047857' }}>
            Все <ChevronRight size={14} />
          </button>
        </div>
        <div className="bg-white rounded-2xl border divide-y overflow-hidden" style={{ borderColor: '#ebe5da' }}>
          {[...data.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 4).map(t => (
            <div key={t.id} className="flex items-center gap-3 px-4 py-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: t.type === 'income' ? '#ecfdf5' : '#fef2f2' }}>
                {t.type === 'income'
                  ? <ArrowUpRight size={16} style={{ color: '#047857' }} />
                  : <ArrowDownRight size={16} style={{ color: '#b91c1c' }} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{t.category}</div>
                <div className="text-xs truncate" style={{ color: '#9e9891' }}>{t.description || t.date}</div>
              </div>
              <div className="font-serif text-base font-medium" style={{ color: t.type === 'income' ? '#047857' : '#1a1612' }}>
                {t.type === 'income' ? '+' : '−'}${t.amount.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function KpiMini({ label, value, sub, color, subColor, icon, highlight }) {
  return (
    <div className="rounded-2xl p-3 border"
      style={{
        background: highlight ? '#ecfdf5' : 'white',
        borderColor: highlight ? '#d1fae5' : '#ebe5da',
        boxShadow: highlight ? 'none' : '0 1px 2px rgba(26,22,18,.04)'
      }}>
      <div className="flex items-center gap-1 text-[10px] font-semibold tracking-wider" style={{ color: highlight ? '#047857' : '#5a5550' }}>
        {icon && <span className="text-sm">{icon}</span>}
        {label}
      </div>
      <div className="font-serif text-xl font-medium mt-1" style={{ color, letterSpacing: '-0.5px' }}>{value}</div>
      <div className="text-[10px] mt-0.5" style={{ color: subColor || '#9e9891' }}>{sub}</div>
    </div>
  );
}

/* ============================== TRANSACTIONS ============================== */
function Transactions({ data, save, onAdd, setEditing }) {
  const [filter, setFilter] = useState('all');

  const list = useMemo(() => {
    let arr = [...data.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    if (filter === 'income') arr = arr.filter(t => t.type === 'income');
    if (filter === 'expense') arr = arr.filter(t => t.type === 'expense');
    return arr;
  }, [data.transactions, filter]);

  const del = async (id) => {
    await save({ ...data, transactions: data.transactions.filter(t => t.id !== id) });
  };

  return (
    <div>
      <Header title="Операции" subtitle={`${list.length} записей`} right={
        <button onClick={onAdd} className="w-10 h-10 rounded-xl text-white flex items-center justify-center"
          style={{ background: '#1a1612' }}>
          <Plus size={20} strokeWidth={2.5} />
        </button>
      } />

      <div className="px-4">
        <div className="flex gap-1.5 mb-3 bg-white p-1 rounded-xl border" style={{ borderColor: '#ebe5da' }}>
          {[{ k: 'all', l: 'Все' }, { k: 'income', l: 'Доходы' }, { k: 'expense', l: 'Расходы' }].map(b => (
            <button
              key={b.k}
              onClick={() => setFilter(b.k)}
              className="flex-1 py-2 rounded-lg text-sm font-medium transition"
              style={{
                background: filter === b.k ? '#1a1612' : 'transparent',
                color: filter === b.k ? 'white' : '#5a5550'
              }}>{b.l}</button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border divide-y overflow-hidden" style={{ borderColor: '#ebe5da' }}>
          {list.map(t => (
            <div key={t.id} className="flex items-center gap-3 px-4 py-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: t.type === 'income' ? '#ecfdf5' : '#fef2f2' }}>
                {t.type === 'income'
                  ? <ArrowUpRight size={16} style={{ color: '#047857' }} />
                  : <ArrowDownRight size={16} style={{ color: '#b91c1c' }} />}
              </div>
              <button onClick={() => setEditing(t)} className="flex-1 text-left min-w-0">
                <div className="font-medium text-sm truncate">{t.category}</div>
                <div className="text-xs truncate" style={{ color: '#9e9891' }}>{t.description || '—'} · {t.date}</div>
              </button>
              <div className="font-serif text-base font-medium mr-2" style={{ color: t.type === 'income' ? '#047857' : '#1a1612' }}>
                {t.type === 'income' ? '+' : '−'}${t.amount.toLocaleString()}
              </div>
              <button onClick={() => del(t.id)} style={{ color: '#9e9891' }} className="p-1.5">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          {list.length === 0 && (
            <div className="p-8 text-center text-sm" style={{ color: '#9e9891' }}>Нет операций</div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================== TRADES ============================== */
function Trades({ data, save, onAdd }) {
  const [filter, setFilter] = useState('all');
  const s = useMemo(() => computeTradeStats(data.trades), [data.trades]);

  const trades = useMemo(() => {
    let arr = [...data.trades].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    if (filter === 'today') arr = arr.filter(t => t.date === todayStr());
    if (filter === 'month') arr = arr.filter(t => t.date.startsWith(monthStr()));
    return arr;
  }, [data.trades, filter]);

  const del = async (id) => {
    await save({ ...data, trades: data.trades.filter(t => t.id !== id) });
  };

  const limitLeft = data.settings.deposit * data.settings.dailyLossLimit + Math.min(0, s.pnlToday);
  const riskPerTrade = data.settings.deposit * data.settings.riskPerTrade;

  return (
    <div>
      <div className="px-5 pt-5 pb-3">
        <div className="flex justify-between items-center">
          <div>
            <div className="flex gap-1.5 items-center">
              <div className="w-2 h-2 rounded-full" style={{ background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
              <span className="text-[11px] font-semibold tracking-wide" style={{ color: '#047857' }}>РЫНОК ОТКРЫТ</span>
            </div>
            <div className="font-serif text-2xl mt-1" style={{ letterSpacing: '-1.2px' }}>Трейдинг</div>
          </div>
          <button onClick={onAdd} className="w-10 h-10 rounded-xl text-white flex items-center justify-center"
            style={{ background: '#1a1612' }}>
            <Plus size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <div className="px-4">
        {/* P&L Hero */}
        <div className="rounded-3xl p-5 text-white mb-3 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #047857 0%, #065f46 100%)' }}>
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(16,185,129,.4), transparent 70%)' }} />

          <div className="flex justify-between items-center relative">
            <div>
              <div className="text-[11px] tracking-wide" style={{ color: 'rgba(255,255,255,.7)' }}>P&L · СЕГОДНЯ</div>
              <div className="font-serif mt-0.5" style={{ fontSize: '40px', letterSpacing: '-2px', lineHeight: 1 }}>
                {s.pnlToday >= 0 ? '+' : '−'}${Math.abs(s.pnlToday).toLocaleString()}
              </div>
            </div>
            <div className="backdrop-blur px-3 py-2 rounded-xl text-center" style={{ background: 'rgba(255,255,255,.15)' }}>
              <div className="text-xl font-bold">{s.tradesToday}</div>
              <div className="text-[9px] tracking-wide" style={{ color: 'rgba(255,255,255,.7)' }}>СДЕЛКИ</div>
            </div>
          </div>

          <div className="flex justify-between mt-4 pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,.15)' }}>
            <div>
              <div className="text-[10px]" style={{ color: 'rgba(255,255,255,.6)' }}>Лимит дня</div>
              <div className="text-[13px] font-semibold">${limitLeft.toLocaleString()} остаток</div>
            </div>
            <div className="text-right">
              <div className="text-[10px]" style={{ color: 'rgba(255,255,255,.6)' }}>Риск/сделку</div>
              <div className="text-[13px] font-semibold">${riskPerTrade} ({(data.settings.riskPerTrade * 100).toFixed(0)}%)</div>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-1.5 mb-3">
          <StatMini label="WIN" value={`${(s.winRate * 100).toFixed(0)}%`} color="#047857" />
          <StatMini label="PF" value={s.pf.toFixed(2)} color="#047857" />
          <StatMini label="AVG R" value={s.avgR.toFixed(2)} color="#d97706" />
          <StatMini label="МЕС" value={fmtShort(s.totalPnl)} color="#047857" />
        </div>

        <div className="flex justify-between items-center mb-2">
          <div className="text-[13px] font-semibold">Сделки</div>
          <div className="flex gap-1">
            {[{k:'all',l:'Все'},{k:'today',l:'Сегодня'},{k:'month',l:'Месяц'}].map(b => (
              <button key={b.k} onClick={() => setFilter(b.k)}
                className="px-3 py-1 rounded-full text-[11px] font-medium transition"
                style={{
                  background: filter === b.k ? '#1a1612' : 'transparent',
                  color: filter === b.k ? 'white' : '#5a5550'
                }}>{b.l}</button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {trades.map(t => {
            const pnl = computeTradePnl(t);
            const risk = Math.abs(t.entry - t.stop) * t.qty;
            const r = risk > 0 ? pnl / risk : 0;
            const isWin = pnl >= 0;
            return (
              <div key={t.id} className="bg-white rounded-2xl p-3.5 border border-l-4"
                style={{
                  borderColor: '#ebe5da',
                  borderLeftColor: isWin ? '#047857' : '#f43f5e',
                  boxShadow: '0 1px 2px rgba(26,22,18,.04)'
                }}>
                <div className="flex justify-between items-start">
                  <div className="flex gap-2.5 items-center">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{ background: t.side === 'Long' ? '#ecfdf5' : '#fef2f2' }}>
                      {t.side === 'Long'
                        ? <ArrowUpRight size={16} style={{ color: '#047857' }} strokeWidth={2.5} />
                        : <ArrowDownRight size={16} style={{ color: '#f43f5e' }} strokeWidth={2.5} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <div className="font-serif text-base font-medium" style={{ letterSpacing: '-0.3px' }}>{t.ticker}</div>
                        <div className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                          style={{
                            background: t.side === 'Long' ? '#ecfdf5' : '#fef2f2',
                            color: t.side === 'Long' ? '#047857' : '#f43f5e'
                          }}>{t.side.toUpperCase()}</div>
                      </div>
                      <div className="text-[10px] mt-0.5" style={{ color: '#9e9891' }}>
                        {t.setup} · {t.entryTime}–{t.exitTime}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-serif font-medium text-lg" style={{
                      color: isWin ? '#047857' : '#f43f5e',
                      letterSpacing: '-0.3px'
                    }}>
                      {isWin ? '+' : '−'}${Math.abs(pnl).toFixed(0)}
                    </div>
                    <div className="text-[10px] font-semibold" style={{ color: isWin ? '#047857' : '#f43f5e' }}>
                      {r >= 0 ? '+' : ''}{r.toFixed(2)}R
                    </div>
                  </div>
                </div>
                {t.mistake && t.mistake !== '—' && (
                  <div className="mt-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium flex items-center gap-1.5"
                    style={{ background: '#fef3c7', color: '#78350f' }}>
                    <Sparkles size={12} />
                    {t.mistake}{t.notes && ` · ${t.notes}`}
                  </div>
                )}
                <button onClick={() => del(t.id)} className="absolute opacity-0">del</button>
              </div>
            );
          })}
          {trades.length === 0 && (
            <div className="bg-white rounded-2xl p-8 text-center border text-sm" style={{ borderColor: '#ebe5da', color: '#9e9891' }}>
              Нет сделок
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatMini({ label, value, color }) {
  return (
    <div className="bg-white rounded-xl p-2.5 text-center border" style={{ borderColor: '#ebe5da' }}>
      <div className="text-[9px] font-semibold tracking-wider" style={{ color: '#9e9891' }}>{label}</div>
      <div className="font-serif text-lg font-medium mt-0.5" style={{ color }}>{value}</div>
    </div>
  );
}

/* ============================== GOALS ============================== */
function Goals({ data, save, setShowAdd }) {
  const sorted = [...data.goals].sort((a, b) => a.priority - b.priority);
  const america = sorted[0];

  return (
    <div>
      <Header title="Мечты в цифрах" subtitle={`${sorted.length} активные цели`} serif />

      <div className="px-4">
        {/* AMERICA hero */}
        {america && (
          <div className="rounded-3xl p-5 text-white mb-3 relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #0a1628 0%, #1e293b 100%)' }}>
            <div className="absolute -top-12 -right-12 w-52 h-52 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(245,158,11,.22), transparent 70%)' }} />

            <div className="flex gap-3.5 items-center relative">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 text-3xl shadow-lg"
                style={{ background: 'linear-gradient(135deg, #fbbf24, #d97706)' }}>
                {america.icon}
              </div>
              <div>
                <div className="inline-block text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded"
                  style={{ background: 'rgba(245,158,11,.2)', color: '#fde68a' }}>
                  ✨ ГЛАВНАЯ МЕЧТА
                </div>
                <div className="font-serif text-lg mt-1">{america.name}</div>
              </div>
            </div>

            <div className="mt-4 flex justify-between items-baseline">
              <div className="font-serif" style={{ fontSize: '40px', letterSpacing: '-2px', lineHeight: 1 }}>
                ${america.saved.toLocaleString()}
              </div>
              <div className="text-right">
                <div className="text-[10px] tracking-wide" style={{ color: 'rgba(255,255,255,.6)' }}>ОСТАЛОСЬ</div>
                <div className="text-[15px] font-semibold" style={{ color: '#fde68a' }}>
                  ${(america.target - america.saved).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="mt-4 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,.1)' }}>
              <div className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, (america.saved / america.target) * 100)}%`,
                  background: 'linear-gradient(90deg, #fbbf24, #fde68a)',
                  boxShadow: '0 0 12px rgba(245,158,11,.5)'
                }} />
            </div>

            <div className="flex justify-between mt-2 text-[9px]" style={{ color: 'rgba(255,255,255,.4)' }}>
              <span style={{ color: '#fde68a', fontWeight: 600 }}>$0</span>
              <span>$25K</span><span>$50K</span><span>$75K</span>
              <span style={{ color: 'rgba(255,255,255,.6)' }}>${(america.target/1000)}K</span>
            </div>

            <div className="mt-4 flex justify-between items-center">
              <div>
                <div className="text-[10px] tracking-wide" style={{ color: 'rgba(255,255,255,.5)' }}>ЕЖЕМЕСЯЧНО</div>
                <div className="text-sm font-semibold">${america.monthlyContrib.toLocaleString()} · {monthsToGoal(america)} мес</div>
              </div>
              <button onClick={() => setShowAdd(america.id)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1"
                style={{ background: '#fde68a', color: '#78350f' }}>
                Пополнить <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Other goals */}
        <div className="space-y-2">
          {sorted.slice(1).map(g => {
            const pct = (g.saved / g.target) * 100;
            const colors = ['#10b981', '#f59e0b', '#f43f5e'];
            const color = colors[(g.priority - 2) % colors.length];
            return (
              <div key={g.id} className="bg-white rounded-2xl p-3.5 border" style={{ borderColor: '#ebe5da', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
                <div className="flex gap-3 items-center">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                    style={{ background: `${color}15` }}>
                    {g.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold truncate">{g.name}</div>
                    <div className="text-[11px] mt-0.5" style={{ color: '#9e9891' }}>
                      ${g.monthlyContrib}/мес · ≈ {monthsToGoal(g)} мес
                    </div>
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <div className="font-serif text-lg font-medium" style={{ letterSpacing: '-0.3px' }}>
                      ${Math.round(g.saved / 1000)}k
                    </div>
                    <button onClick={() => setShowAdd(g.id)} className="w-7 h-7 rounded-lg text-white flex items-center justify-center ml-1"
                      style={{ background: color }}>
                      <Plus size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
                <div className="h-1 rounded-full mt-3 overflow-hidden" style={{ background: '#f4efe5' }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
                </div>
                <div className="flex justify-between mt-1.5 text-[10px]" style={{ color: '#9e9891' }}>
                  <span>{pct.toFixed(0)}% · ${g.saved.toLocaleString()} из ${g.target.toLocaleString()}</span>
                  <span style={{ color, fontWeight: 600 }}>
                    {pct < 10 ? 'начало пути' : pct < 40 ? 'на верном пути' : pct < 80 ? 'уже близко' : 'финиш рядом'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================== MORE ============================== */
function More({ data, save, resetData }) {
  const [section, setSection] = useState(null);

  if (section === 'capital') return <Capital data={data} save={save} onBack={() => setSection(null)} />;
  if (section === 'settings') return <SettingsView data={data} save={save} onBack={() => setSection(null)} />;
  if (section === 'profile') return <ProfileView data={data} save={save} onBack={() => setSection(null)} />;

  const items = [
    { key: 'capital', icon: Wallet, title: 'Капитал', sub: 'Активы и обязательства', color: '#1a1612', bg: '#f5f0e8' },
    { key: 'profile', icon: Briefcase, title: 'Профиль', sub: 'Имя, аватар', color: '#047857', bg: '#ecfdf5' },
    { key: 'settings', icon: Settings, title: 'Настройки', sub: 'Депозит, лимиты риска', color: '#d97706', bg: '#fef3c7' },
  ];

  return (
    <div>
      <Header title="Ещё" />
      <div className="px-4 space-y-2">
        {items.map(it => (
          <button key={it.key} onClick={() => setSection(it.key)}
            className="w-full bg-white rounded-2xl p-3.5 border flex items-center gap-3 text-left"
            style={{ borderColor: '#ebe5da', boxShadow: '0 1px 2px rgba(26,22,18,.04)' }}>
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: it.bg }}>
              <it.icon size={20} style={{ color: it.color }} />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-sm">{it.title}</div>
              <div className="text-xs mt-0.5" style={{ color: '#9e9891' }}>{it.sub}</div>
            </div>
            <ChevronRight size={18} style={{ color: '#9e9891' }} />
          </button>
        ))}

        <button onClick={resetData}
          className="w-full bg-white rounded-2xl p-3.5 border flex items-center gap-3 text-left mt-4"
          style={{ borderColor: '#fecdd3' }}>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: '#fef2f2' }}>
            <AlertTriangle size={20} style={{ color: '#b91c1c' }} />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-sm" style={{ color: '#b91c1c' }}>Сбросить данные</div>
            <div className="text-xs mt-0.5" style={{ color: '#9e9891' }}>Вернуть к демо</div>
          </div>
        </button>

        <div className="mt-6 bg-white rounded-2xl p-4 border" style={{ borderColor: '#ebe5da' }}>
          <div className="font-serif italic text-sm" style={{ color: '#5a5550' }}>
            «Лучший дизайн — тот, что становится невидимым, потому что он идеально служит задаче»
          </div>
          <div className="text-[11px] mt-2 font-semibold tracking-wider" style={{ color: '#9e9891' }}>— DIETER RAMS —</div>
        </div>
      </div>
    </div>
  );
}

function Capital({ data, save, onBack }) {
  const nw = data.netWorth;
  const totalAssets = nw.cash + nw.bank + nw.deposits + nw.brokerage + nw.crypto + nw.realEstate + nw.car + nw.other;
  const totalLiab = nw.mortgage + nw.carLoan + nw.creditCards + nw.otherDebt;
  const net = totalAssets - totalLiab;

  const update = async (key, val) => {
    const num = parseFloat(val) || 0;
    await save({ ...data, netWorth: { ...nw, [key]: num } });
  };

  const assetItems = [
    ['cash', 'Наличные', '💵', '#ecfdf5', 'доступно мгновенно'],
    ['bank', 'Банковский счёт', '🏦', '#e0f2fe', ''],
    ['deposits', 'Депозиты', '💰', '#fef3c7', '+ 5% годовых'],
    ['brokerage', 'Брокерский счёт', '📈', '#e0f2fe', ''],
    ['crypto', 'Криптовалюта', '⚡', '#fef3c7', ''],
    ['realEstate', 'Недвижимость', '🏠', '#f5f0e8', ''],
    ['car', 'Автомобиль', '🚗', '#fdf2f8', ''],
    ['other', 'Прочее', '💎', '#f5f0e8', '']
  ];
  const liabItems = [
    ['mortgage', 'Ипотека', '🏠'],
    ['carLoan', 'Автокредит', '🚗'],
    ['creditCards', 'Кредитные карты', '💳'],
    ['otherDebt', 'Прочие долги', '📋']
  ];

  return (
    <div>
      <div className="px-5 pt-5 pb-3 flex items-center gap-3">
        <button onClick={onBack} className="w-9 h-9 rounded-xl bg-white border flex items-center justify-center" style={{ borderColor: '#ebe5da' }}>
          <ChevronLeft size={18} />
        </button>
        <div>
          <div className="text-xs" style={{ color: '#5a5550' }}>Апрель 2026</div>
          <div className="font-serif text-2xl" style={{ letterSpacing: '-1.2px', lineHeight: 1 }}>Капитал</div>
        </div>
      </div>

      <div className="px-4">
        {/* Hero */}
        <div className="rounded-3xl p-5 text-white mb-3 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #1a1612 0%, #2d251d 100%)' }}>
          <div className="absolute -top-12 -right-12 w-52 h-52 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(217,119,6,.2), transparent 70%)' }} />

          <div className="relative">
            <div className="text-xs" style={{ color: 'rgba(255,255,255,.6)' }}>Общий капитал</div>
            <div className="font-serif mt-1" style={{ fontSize: '44px', letterSpacing: '-2.5px', lineHeight: 1 }}>
              ${net.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Split */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <div className="rounded-2xl p-3.5 border" style={{ background: '#ecfdf5', borderColor: '#d1fae5' }}>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#047857' }} />
              <span className="text-[11px] font-semibold" style={{ color: '#047857' }}>Активы</span>
            </div>
            <div className="font-serif text-2xl mt-1" style={{ color: '#064e3b', letterSpacing: '-0.8px' }}>
              ${totalAssets.toLocaleString()}
            </div>
          </div>
          <div className="rounded-2xl p-3.5 border" style={{ background: '#fff7ed', borderColor: '#fed7aa' }}>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#ea580c' }} />
              <span className="text-[11px] font-semibold" style={{ color: '#ea580c' }}>Долги</span>
            </div>
            <div className="font-serif text-2xl mt-1" style={{ color: '#7c2d12', letterSpacing: '-0.8px' }}>
              ${totalLiab.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="text-[13px] font-semibold mb-2">Твои активы</div>
        <div className="bg-white rounded-2xl border divide-y mb-4 overflow-hidden" style={{ borderColor: '#ebe5da' }}>
          {assetItems.map(([key, label, emoji, bg, sub]) => (
            <div key={key} className="flex items-center gap-3 px-3 py-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base flex-shrink-0" style={{ background: bg }}>
                {emoji}
              </div>
              <div className="flex-1">
                <div className="text-[13px] font-medium">{label}</div>
                {sub && <div className="text-[10px]" style={{ color: '#9e9891' }}>{sub}</div>}
              </div>
              <input
                type="number"
                value={nw[key] || ''}
                onChange={(e) => update(key, e.target.value)}
                placeholder="0"
                className="w-24 font-serif text-right text-sm font-medium bg-transparent rounded-lg px-2 py-1 focus:outline-none"
                style={{ color: '#1a1612' }}
              />
            </div>
          ))}
        </div>

        <div className="text-[13px] font-semibold mb-2">Обязательства</div>
        <div className="bg-white rounded-2xl border divide-y overflow-hidden" style={{ borderColor: '#ebe5da' }}>
          {liabItems.map(([key, label, emoji]) => (
            <div key={key} className="flex items-center gap-3 px-3 py-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base" style={{ background: '#fef2f2' }}>
                {emoji}
              </div>
              <div className="flex-1 text-[13px] font-medium">{label}</div>
              <input
                type="number"
                value={nw[key] || ''}
                onChange={(e) => update(key, e.target.value)}
                placeholder="0"
                className="w-24 font-serif text-right text-sm font-medium bg-transparent rounded-lg px-2 py-1 focus:outline-none"
                style={{ color: '#b91c1c' }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsView({ data, save, onBack }) {
  const s = data.settings;
  const update = async (key, val) => {
    const num = parseFloat(val) || 0;
    await save({ ...data, settings: { ...s, [key]: num } });
  };

  return (
    <div>
      <div className="px-5 pt-5 pb-3 flex items-center gap-3">
        <button onClick={onBack} className="w-9 h-9 rounded-xl bg-white border flex items-center justify-center" style={{ borderColor: '#ebe5da' }}>
          <ChevronLeft size={18} />
        </button>
        <div className="font-serif text-2xl" style={{ letterSpacing: '-1.2px' }}>Настройки</div>
      </div>

      <div className="px-4">
        <div className="bg-white rounded-2xl border divide-y overflow-hidden" style={{ borderColor: '#ebe5da' }}>
          {[
            ['deposit', 'Депозит трейдинга', '$'],
            ['riskPerTrade', 'Риск на сделку (0.01 = 1%)', ''],
            ['dailyLossLimit', 'Дневн. лимит потери (0.03 = 3%)', ''],
            ['emergencyMonths', 'Подушка в мес. расходов', 'мес']
          ].map(([k, l, u]) => (
            <div key={k} className="flex items-center gap-3 px-4 py-3">
              <div className="flex-1 text-sm">{l}</div>
              <input
                type="number"
                step="0.01"
                value={s[k] ?? ''}
                onChange={(e) => update(k, e.target.value)}
                className="w-28 font-serif text-right text-sm font-medium bg-transparent focus:outline-none"
              />
              {u && <span className="text-xs" style={{ color: '#9e9891' }}>{u}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfileView({ data, save, onBack }) {
  const [name, setName] = useState(data.user.name);
  const [initial, setInitial] = useState(data.user.initial);

  const saveProfile = async () => {
    await save({ ...data, user: { name: name || 'Алексей', initial: (initial || name[0] || 'А').toUpperCase() } });
    onBack();
  };

  return (
    <div>
      <div className="px-5 pt-5 pb-3 flex items-center gap-3">
        <button onClick={onBack} className="w-9 h-9 rounded-xl bg-white border flex items-center justify-center" style={{ borderColor: '#ebe5da' }}>
          <ChevronLeft size={18} />
        </button>
        <div className="font-serif text-2xl" style={{ letterSpacing: '-1.2px' }}>Профиль</div>
      </div>

      <div className="px-4">
        <div className="bg-white rounded-2xl p-6 border text-center" style={{ borderColor: '#ebe5da' }}>
          <div className="w-20 h-20 mx-auto rounded-full text-white font-serif text-3xl font-bold flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #d97706, #047857)' }}>
            {initial || 'А'}
          </div>
          <div className="mt-4 text-left">
            <label className="text-xs font-medium" style={{ color: '#5a5550' }}>Имя</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full mt-1 rounded-xl px-3 py-2.5 border text-sm focus:outline-none"
              style={{ borderColor: '#ebe5da', background: '#faf8f3' }} />
          </div>
          <div className="mt-3 text-left">
            <label className="text-xs font-medium" style={{ color: '#5a5550' }}>Инициал (для аватара)</label>
            <input type="text" maxLength={1} value={initial} onChange={(e) => setInitial(e.target.value.toUpperCase())}
              className="w-full mt-1 rounded-xl px-3 py-2.5 border text-sm focus:outline-none font-serif"
              style={{ borderColor: '#ebe5da', background: '#faf8f3' }} />
          </div>
          <button onClick={saveProfile}
            className="w-full mt-5 text-white font-semibold py-3 rounded-xl"
            style={{ background: '#1a1612' }}>
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================== MODALS ============================== */
function ModalShell({ title, onClose, onSubmit, submitText = 'Добавить', children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(26,22,18,.5)' }} onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl max-h-[90vh] overflow-y-auto" style={{ background: '#faf8f3' }} onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 border-b" style={{ background: '#faf8f3', borderColor: '#ebe5da' }}>
          <button onClick={onClose} style={{ color: '#5a5550' }} className="p-2 -ml-2"><X size={22} /></button>
          <div className="font-serif text-base font-medium">{title}</div>
          <button onClick={onSubmit} className="p-2 -mr-2" style={{ color: '#047857' }}><Check size={22} strokeWidth={2.5} /></button>
        </div>
        <div className="px-5 py-4">
          {children}
          <button onClick={onSubmit} className="w-full mt-4 text-white font-semibold py-3.5 rounded-2xl"
            style={{ background: '#1a1612' }}>
            {submitText}
          </button>
          <div className="h-8" />
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="mb-3">
      <div className="text-[11px] font-semibold mb-1.5 ml-1 tracking-wider" style={{ color: '#5a5550' }}>{label.toUpperCase()}</div>
      {children}
    </div>
  );
}

const inputStyle = {
  width: '100%',
  background: 'white',
  border: '1px solid #ebe5da',
  borderRadius: '14px',
  padding: '14px 16px',
  fontSize: '14px',
  outline: 'none',
  fontFamily: 'Inter, sans-serif',
  color: '#1a1612'
};

function AddTxModal({ data, save, onClose, editing }) {
  const ed = editing;
  const [type, setType] = useState(ed?.type || 'expense');
  const [date, setDate] = useState(ed?.date || todayStr());
  const [category, setCategory] = useState(ed?.category || '');
  const [amount, setAmount] = useState(ed?.amount?.toString() || '');
  const [description, setDescription] = useState(ed?.description || '');

  const cats = type === 'income' ? INCOME_CATS : EXPENSE_CATS;

  const submit = async () => {
    if (!amount || !category) return;
    const tx = {
      id: ed?.id || Date.now(),
      type, date, category,
      amount: parseFloat(amount),
      description
    };
    let transactions;
    if (ed) transactions = data.transactions.map(t => t.id === ed.id ? tx : t);
    else transactions = [...data.transactions, tx];
    await save({ ...data, transactions });
    onClose();
  };

  return (
    <ModalShell title={ed ? 'Редактировать' : 'Новая операция'} onClose={onClose} onSubmit={submit} submitText={ed ? 'Сохранить' : 'Добавить'}>
      <div className="grid grid-cols-2 gap-2 mb-4 p-1 rounded-2xl border" style={{ borderColor: '#ebe5da', background: 'white' }}>
        <button onClick={() => setType('income')} className="py-2.5 rounded-xl font-medium text-sm transition"
          style={{ background: type === 'income' ? '#047857' : 'transparent', color: type === 'income' ? 'white' : '#5a5550' }}>
          Доход
        </button>
        <button onClick={() => setType('expense')} className="py-2.5 rounded-xl font-medium text-sm transition"
          style={{ background: type === 'expense' ? '#1a1612' : 'transparent', color: type === 'expense' ? 'white' : '#5a5550' }}>
          Расход
        </button>
      </div>

      <Field label="Сумма">
        <input type="number" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)}
          placeholder="0" autoFocus
          className="w-full bg-white rounded-2xl px-4 py-3 border font-serif focus:outline-none"
          style={{ borderColor: '#ebe5da', fontSize: '28px', letterSpacing: '-1px', color: '#1a1612' }} />
      </Field>

      <Field label="Категория">
        <select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
          <option value="">Выберите...</option>
          {cats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>

      <Field label="Описание (необязательно)">
        <input type="text" value={description} onChange={e => setDescription(e.target.value)} style={inputStyle} />
      </Field>

      <Field label="Дата">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} style={inputStyle} />
      </Field>
    </ModalShell>
  );
}

function AddTradeModal({ data, save, onClose }) {
  const [t, setT] = useState({
    date: todayStr(), entryTime: '', exitTime: '', ticker: '', setup: SETUPS[0],
    session: SESSIONS[1], side: 'Long', entry: '', stop: '', tp: '', exit: '', qty: '', commission: '', discipline: 4, mistake: '—', notes: ''
  });

  const upd = (k, v) => setT({ ...t, [k]: v });

  const submit = async () => {
    if (!t.ticker || !t.entry || !t.exit || !t.qty) return;
    const trade = {
      id: Date.now(),
      ...t,
      entry: parseFloat(t.entry), stop: parseFloat(t.stop) || 0,
      tp: parseFloat(t.tp) || 0, exit: parseFloat(t.exit),
      qty: parseFloat(t.qty), commission: parseFloat(t.commission) || 0,
      discipline: parseInt(t.discipline) || 3
    };
    await save({ ...data, trades: [...data.trades, trade] });
    onClose();
  };

  return (
    <ModalShell title="Новая сделка" onClose={onClose} onSubmit={submit}>
      <div className="grid grid-cols-2 gap-2 mb-3 p-1 rounded-2xl border" style={{ borderColor: '#ebe5da', background: 'white' }}>
        <button onClick={() => upd('side', 'Long')} className="py-2.5 rounded-xl font-medium text-sm"
          style={{ background: t.side === 'Long' ? '#047857' : 'transparent', color: t.side === 'Long' ? 'white' : '#5a5550' }}>Long</button>
        <button onClick={() => upd('side', 'Short')} className="py-2.5 rounded-xl font-medium text-sm"
          style={{ background: t.side === 'Short' ? '#f43f5e' : 'transparent', color: t.side === 'Short' ? 'white' : '#5a5550' }}>Short</button>
      </div>

      <Field label="Тикер">
        <input type="text" value={t.ticker} onChange={e => upd('ticker', e.target.value.toUpperCase())}
          autoFocus placeholder="AAPL"
          className="w-full bg-white rounded-2xl px-4 py-3 border font-serif focus:outline-none"
          style={{ borderColor: '#ebe5da', fontSize: '22px', fontWeight: 500, letterSpacing: '-0.3px' }} />
      </Field>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Сетап">
          <select value={t.setup} onChange={e => upd('setup', e.target.value)} style={{...inputStyle, fontSize: '13px'}}>
            {SETUPS.map(x => <option key={x} value={x}>{x}</option>)}
          </select>
        </Field>
        <Field label="Сессия">
          <select value={t.session} onChange={e => upd('session', e.target.value)} style={{...inputStyle, fontSize: '13px'}}>
            {SESSIONS.map(x => <option key={x} value={x}>{x}</option>)}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Вход">
          <input type="number" inputMode="decimal" value={t.entry} onChange={e => upd('entry', e.target.value)} style={inputStyle} />
        </Field>
        <Field label="Выход">
          <input type="number" inputMode="decimal" value={t.exit} onChange={e => upd('exit', e.target.value)} style={inputStyle} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Стоп">
          <input type="number" inputMode="decimal" value={t.stop} onChange={e => upd('stop', e.target.value)} style={inputStyle} />
        </Field>
        <Field label="TP">
          <input type="number" inputMode="decimal" value={t.tp} onChange={e => upd('tp', e.target.value)} style={inputStyle} />
        </Field>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Field label="Кол-во">
          <input type="number" inputMode="decimal" value={t.qty} onChange={e => upd('qty', e.target.value)} style={inputStyle} />
        </Field>
        <Field label="Комисс.">
          <input type="number" inputMode="decimal" value={t.commission} onChange={e => upd('commission', e.target.value)} style={inputStyle} />
        </Field>
        <Field label="Дисц.">
          <select value={t.discipline} onChange={e => upd('discipline', e.target.value)} style={{...inputStyle, fontSize: '13px'}}>
            {[1, 2, 3, 4, 5].map(x => <option key={x} value={x}>{x}/5</option>)}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Вход (время)">
          <input type="time" value={t.entryTime} onChange={e => upd('entryTime', e.target.value)} style={inputStyle} />
        </Field>
        <Field label="Выход (время)">
          <input type="time" value={t.exitTime} onChange={e => upd('exitTime', e.target.value)} style={inputStyle} />
        </Field>
      </div>

      <Field label="Ошибка">
        <select value={t.mistake} onChange={e => upd('mistake', e.target.value)} style={inputStyle}>
          {MISTAKES.map(x => <option key={x} value={x}>{x}</option>)}
        </select>
      </Field>

      <Field label="Заметки">
        <input type="text" value={t.notes} onChange={e => upd('notes', e.target.value)} style={inputStyle} />
      </Field>
    </ModalShell>
  );
}

function AddToGoalModal({ data, save, onClose, goalId }) {
  const goal = data.goals.find(g => g.id === goalId);
  const [amount, setAmount] = useState('');

  const submit = async () => {
    const n = parseFloat(amount);
    if (!n) return;
    const goals = data.goals.map(g => g.id === goalId ? { ...g, saved: g.saved + n } : g);
    await save({ ...data, goals });
    onClose();
  };

  if (!goal) return null;

  return (
    <ModalShell title={`${goal.icon} ${goal.name}`} onClose={onClose} onSubmit={submit}>
      <Field label="Сколько добавить">
        <input type="number" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)}
          autoFocus placeholder="0"
          className="w-full bg-white rounded-2xl px-4 py-3 border font-serif focus:outline-none"
          style={{ borderColor: '#ebe5da', fontSize: '32px', letterSpacing: '-1.5px', fontWeight: 500 }} />
      </Field>
      <div className="bg-white rounded-xl p-3 border mt-1" style={{ borderColor: '#ebe5da' }}>
        <div className="flex justify-between text-xs" style={{ color: '#5a5550' }}>
          <span>Сейчас отложено</span>
          <span className="font-serif font-medium">${goal.saved.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-xs mt-1" style={{ color: '#5a5550' }}>
          <span>Цель</span>
          <span className="font-serif font-medium">${goal.target.toLocaleString()}</span>
        </div>
      </div>
    </ModalShell>
  );
}

/* ============================== SHARED ============================== */
function Header({ title, subtitle, right, serif }) {
  return (
    <div className="px-5 pt-5 pb-3 flex justify-between items-start">
      <div>
        {subtitle && <div className="text-xs" style={{ color: '#5a5550' }}>{subtitle}</div>}
        <div className={`${serif ? 'font-serif' : ''} text-2xl`} style={{ letterSpacing: serif ? '-1.5px' : '-0.5px', fontWeight: serif ? 400 : 700 }}>
          {title}
        </div>
      </div>
      {right}
    </div>
  );
}

function BottomNav({ tab, setTab }) {
  const items = [
    { k: 'home', icon: Home, label: 'Главная' },
    { k: 'tx', icon: Wallet, label: 'Операции' },
    { k: 'trades', icon: TrendingUp, label: 'Трейдинг' },
    { k: 'goals', icon: Target, label: 'Цели' },
    { k: 'more', icon: MoreHorizontal, label: 'Ещё' }
  ];
  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 flex justify-around py-2 backdrop-blur border-t"
      style={{ background: 'rgba(255,255,255,.92)', borderColor: '#ebe5da', paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}>
      <div className="w-full max-w-md mx-auto flex justify-around">
        {items.map(it => {
          const Ic = it.icon;
          const active = tab === it.k;
          return (
            <button key={it.k} onClick={() => setTab(it.k)} className="flex flex-col items-center gap-0.5 px-3 py-1.5">
              <Ic size={22} strokeWidth={active ? 2.5 : 1.8} style={{ color: active ? '#1a1612' : '#9e9891' }} />
              <span className="text-[10px] font-medium" style={{ color: active ? '#1a1612' : '#9e9891' }}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================== COMPUTATIONS ============================== */
function computeStats(data) {
  const thisMonth = monthStr();
  const lastMonth = (() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().slice(0, 7);
  })();
  const inMonth = data.transactions.filter(t => t.date.startsWith(thisMonth));
  const inLastMonth = data.transactions.filter(t => t.date.startsWith(lastMonth));

  const incomeMonth = inMonth.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenseMonth = inMonth.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const incomeLast = inLastMonth.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const incomeGrowth = incomeLast > 0 ? Math.round(((incomeMonth - incomeLast) / incomeLast) * 100) : 12;

  const savingsRate = incomeMonth > 0 ? (incomeMonth - expenseMonth) / incomeMonth : 0;

  const nw = data.netWorth;
  const totalAssets = nw.cash + nw.bank + nw.deposits + nw.brokerage + nw.crypto + nw.realEstate + nw.car + nw.other;
  const totalLiab = nw.mortgage + nw.carLoan + nw.creditCards + nw.otherDebt;
  const netWorth = totalAssets - totalLiab;
  const netGrowth = incomeMonth - expenseMonth;

  return { incomeMonth, expenseMonth, savingsRate, netWorth, netGrowth, incomeGrowth };
}

function computeTradePnl(t) {
  const dir = t.side === 'Long' ? 1 : -1;
  return dir * (t.exit - t.entry) * t.qty - (t.commission || 0);
}

function computeTradeStats(trades) {
  if (trades.length === 0) return { winRate: 0, pf: 0, avgR: 0, totalPnl: 0, tradesToday: 0, pnlToday: 0 };
  const pnls = trades.map(computeTradePnl);
  const totalPnl = pnls.reduce((a, b) => a + b, 0);
  const wins = pnls.filter(p => p > 0);
  const losses = pnls.filter(p => p < 0);
  const winRate = wins.length / trades.length;
  const gp = wins.reduce((a, b) => a + b, 0);
  const gl = Math.abs(losses.reduce((a, b) => a + b, 0));
  const pf = gl > 0 ? gp / gl : (gp > 0 ? 999 : 0);
  const rs = trades.map(t => {
    const risk = Math.abs(t.entry - t.stop) * t.qty;
    const pnl = computeTradePnl(t);
    return risk > 0 ? pnl / risk : 0;
  });
  const avgR = rs.length > 0 ? rs.reduce((a, b) => a + b, 0) / rs.length : 0;

  const today = todayStr();
  const todayTrades = trades.filter(t => t.date === today);
  const pnlToday = todayTrades.map(computeTradePnl).reduce((a, b) => a + b, 0);

  return { winRate, pf, avgR, totalPnl, tradesToday: todayTrades.length, pnlToday };
}

function monthsToGoal(g) {
  if (g.saved >= g.target) return 0;
  if (!g.monthlyContrib || g.monthlyContrib <= 0) return '∞';
  return Math.ceil((g.target - g.saved) / g.monthlyContrib);
}
