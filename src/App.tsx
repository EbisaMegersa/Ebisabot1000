import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, ClipboardList, Users, Wallet, User, Play, Copy, CheckCircle2, ChevronRight, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { cn } from '@/src/lib/utils';

// Types
interface UserData {
  id: number;
  username: string;
  full_name: string;
  balance: number;
  withdrawn: number;
  ads_watched: number;
  referrals: number;
  created_at: string;
}

// Telegram WebApp Mock/Access
const getTelegramUser = () => {
  // @ts-ignore
  const tg = window.Telegram?.WebApp;
  if (tg?.initDataUnsafe?.user) {
    return tg.initDataUnsafe.user;
  }
  // Fallback for development
  return { id: 12345678, first_name: 'Alpha', last_name: 'Tester', username: 'alphatester' };
};

// Components
const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Tasks', path: '/tasks', icon: ClipboardList },
    { name: 'Refer', path: '/refer', icon: Users },
    { name: 'Wallet', path: '/wallet', icon: Wallet },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-24">
      <main className="flex-grow p-4 max-w-md mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
      
      <nav className="fixed bottom-0 left-0 right-0 bg-navy-light/90 backdrop-blur-xl border-t border-white/10 px-4 py-2 flex justify-between items-center z-50">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300",
                isActive ? "text-purple-primary scale-110" : "text-gray-400 opacity-70 hover:opacity-100"
              )}
            >
              <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium tracking-wide">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

const HomePage = ({ user, onWatchAd }: { user: UserData | null, onWatchAd: () => void }) => {
  const [isWatching, setIsWatching] = useState(false);
  const [timer, setTimer] = useState(0);

  const handleWatch = () => {
    setIsWatching(true);
    setTimer(10);
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsWatching(false);
          onWatchAd();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const chartData = [
    { day: 'Sun', amount: 0.45 },
    { day: 'Mon', amount: 0.85 },
    { day: 'Tue', amount: 1.25 },
    { day: 'Wed', amount: 0.90 },
    { day: 'Thu', amount: 1.50 },
    { day: 'Fri', amount: 1.10 },
    { day: 'Sat', amount: 0.65 },
  ];

  if (!user) return <div className="animate-pulse space-y-4">
    <div className="h-32 bg-navy-light rounded-2xl w-full"></div>
    <div className="h-48 bg-navy-light rounded-2xl w-full"></div>
  </div>;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-xl font-display font-bold">
          Hello, <span className="text-purple-primary">{user.full_name}</span>!
        </h1>
        <p className="text-gray-400 text-sm">Let's earn some money today!</p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 glass-card bg-gradient-to-br from-purple-primary to-purple-secondary overflow-hidden relative">
          <div className="z-10 relative">
            <p className="text-white/80 text-sm font-medium">Total Balance</p>
            <h2 className="text-4xl font-display font-bold mt-1">${user.balance.toFixed(2)}</h2>
          </div>
          <div className="absolute top-0 right-0 p-4 opacity-20">
            <TrendingUp size={80} />
          </div>
        </div>
        
        <div className="glass-card p-4 space-y-1">
          <p className="text-gray-400 text-xs uppercase tracking-wider">Withdrawn</p>
          <p className="text-lg font-bold">${user.withdrawn.toFixed(2)}</p>
        </div>
        
        <div className="glass-card p-4 space-y-1">
          <p className="text-gray-400 text-xs uppercase tracking-wider">Referrals</p>
          <p className="text-lg font-bold">{user.referrals}</p>
        </div>
      </div>

      <button
        disabled={isWatching}
        onClick={handleWatch}
        className={cn(
          "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all duration-300 shadow-lg shadow-purple-primary/20",
          isWatching ? "bg-navy-light text-gray-500 cursor-not-allowed" : "bg-purple-primary hover:bg-purple-secondary text-white active:scale-95"
        )}
      >
        <Play size={20} fill={!isWatching ? "currentColor" : "none"} />
        {isWatching ? `Watching Video Ad (${timer}s)...` : "▶ Watch Video Ad"}
      </button>

      <div className="glass-card">
        <h3 className="text-sm font-bold mb-6 flex items-center gap-2">
          <TrendingUp size={16} className="text-purple-primary" />
          Income Stats (7 Days)
        </h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
              <Tooltip 
                cursor={{fill: 'rgba(255,255,255,0.05)'}} 
                contentStyle={{backgroundColor: '#161a33', border: 'none', borderRadius: '12px', fontSize: '12px'}}
              />
              <Bar dataKey="amount" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const TasksPage = () => (
  <div className="space-y-6">
    <h2 className="text-xl font-display font-bold">Daily Tasks</h2>
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="glass-card flex items-center justify-between group cursor-pointer hover:border-purple-primary/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-primary/10 flex items-center justify-center text-purple-primary">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <h4 className="font-bold">Basic Social Task {i}</h4>
              <p className="text-xs text-green-400">+$0.10 Reward</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-gray-600 group-hover:text-purple-primary transition-colors" />
        </div>
      ))}
    </div>
  </div>
);

const ReferPage = ({ user }: { user: UserData | null }) => {
  const [copied, setCopied] = useState(false);
  const refLink = user ? `t.me/Taskebisabot?start=REF${user.id}` : 'Loading...';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(refLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 text-center">
      <div className="py-8 flex justify-center">
        <div className="w-32 h-32 rounded-full bg-navy-light flex items-center justify-center border-2 border-purple-primary/30 relative">
          <Users size={64} className="text-purple-primary" />
          <div className="absolute -bottom-2 -right-2 bg-purple-primary text-white text-xs font-bold px-3 py-1 rounded-full border-2 border-navy-dark">
            $1.00 / Ref
          </div>
        </div>
      </div>
      
      <div className="space-y-2">
        <h2 className="text-2xl font-display font-bold">Refer & Earn</h2>
        <p className="text-gray-400 text-sm max-w-[280px] mx-auto">
          Invite your friends to join the Ebisatskos family and earn $1.00 for every friend who joins!
        </p>
      </div>

      <div className="glass-card bg-navy-light/30 border-dashed">
        <p className="text-xs text-gray-400 mb-3 text-left">Your unique referral link:</p>
        <div className="flex items-center gap-2">
          <div className="bg-navy-dark flex-grow p-3 rounded-xl border border-white/5 text-xs font-mono text-gray-300 truncate text-left">
            {refLink}
          </div>
          <button 
            onClick={copyToClipboard}
            className="p-3 rounded-xl bg-purple-primary text-white active:scale-90 transition-transform"
          >
            {copied ? <CheckCircle2 size={18} /> : <Copy size={18} />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass-card text-center p-4">
          <p className="text-3xl font-display font-bold text-purple-primary">{user?.referrals || 0}</p>
          <p className="text-xs text-gray-400 uppercase mt-1">Direct Referrals</p>
        </div>
        <div className="glass-card text-center p-4">
          <p className="text-3xl font-display font-bold text-green-400">${(user?.referrals || 0).toFixed(2)}</p>
          <p className="text-xs text-gray-400 uppercase mt-1">Earnings</p>
        </div>
      </div>
    </div>
  );
};

const WalletPage = ({ user, onWithdraw }: { user: UserData | null, onWithdraw: (amount: number, address: string) => void }) => {
  const [amount, setAmount] = useState('');
  const [address, setAddress] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onWithdraw(parseFloat(amount), address);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-display font-bold">Wallet & Withdrawal</h2>
      
      <div className="glass-card bg-gradient-to-tr from-purple-primary/20 to-navy-light p-6">
        <p className="text-gray-400 text-sm">Available Balance</p>
        <p className="text-4xl font-display font-bold mt-2">${user?.balance.toFixed(2)}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 ml-1">Withdraw Amount ($)</label>
          <input 
            type="number" 
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-navy-light border border-white/10 rounded-xl p-4 focus:border-purple-primary outline-none transition-colors"
          />
          <p className="text-[10px] text-gray-500 ml-1 italic">Minimum withdrawal distance: $5.00</p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 ml-1">Wallet Address (USDT/BEP20)</label>
          <input 
            type="text" 
            placeholder="0x..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-navy-light border border-white/10 rounded-xl p-4 focus:border-purple-primary outline-none transition-colors"
          />
        </div>

        <button 
          type="submit"
          className="w-full bg-purple-primary hover:bg-purple-secondary py-4 rounded-xl font-display font-bold shadow-lg shadow-purple-primary/20 transition-all"
        >
          Request Withdrawal
        </button>
      </form>

      <div>
        <h3 className="text-sm font-bold mb-4 uppercase tracking-widest text-gray-500">History</h3>
        <div className="glass-card p-0 overflow-hidden divide-y divide-white/5">
          <div className="p-4 flex justify-between items-center bg-white/5">
            <span className="text-xs text-gray-400">No recent transactions found.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProfilePage = ({ user }: { user: UserData | null }) => (
  <div className="space-y-6">
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-primary to-purple-secondary flex items-center justify-center text-3xl font-display font-bold shadow-xl">
        {user?.full_name?.charAt(0)}
      </div>
      <div className="text-center">
        <h2 className="text-xl font-display font-bold">{user?.full_name}</h2>
        <p className="text-gray-400 text-sm">@{user?.username || 'user'}</p>
      </div>
    </div>

    <div className="glass-card divide-y divide-white/5 p-0 overflow-hidden">
      <div className="p-4 flex justify-between items-center">
        <span className="text-gray-400 text-sm">User ID</span>
        <span className="font-mono text-sm">{user?.id}</span>
      </div>
      <div className="p-4 flex justify-between items-center">
        <span className="text-gray-400 text-sm">Member Since</span>
        <span className="text-sm">{user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Loading...'}</span>
      </div>
      <div className="p-4 flex justify-between items-center">
        <span className="text-gray-400 text-sm">Account Status</span>
        <span className="text-green-400 text-sm font-bold flex items-center gap-1">
          <CheckCircle2 size={14} /> Active
        </span>
      </div>
    </div>

    <button className="w-full bg-navy-light border border-white/10 p-4 rounded-xl text-red-500 font-bold hover:bg-red-500/10 transition-colors">
      Support / Contact Us
    </button>
  </div>
);

export default function App() {
  const [user, setUser] = useState<UserData | null>(null);
  const tgUser = getTelegramUser();

  const fetchUser = async () => {
    try {
      const res = await fetch(`/api/user/${tgUser.id}`);
      const data = await res.json();
      if (!data.error) setUser(data);
    } catch (e) {
      console.error('Failed to fetch user', e);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleWatchAd = async () => {
    try {
      const res = await fetch('/api/watch-ad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: tgUser.id })
      });
      const data = await res.json();
      if (data.success) {
        setUser(prev => prev ? { ...prev, balance: data.balance, ads_watched: data.ads_watched } : null);
        // @ts-ignore
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
      }
    } catch (e) {
      console.error('Ad watch error', e);
    }
  };

  const handleWithdraw = async (amount: number, address: string) => {
    if (!amount || !address) return alert('Please enter amount and address');
    
    try {
      const res = await fetch('/api/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: tgUser.id, amount, address })
      });
      const data = await res.json();
      if (data.success) {
        alert('Withdrawal request submitted!');
        fetchUser();
      } else {
        alert(data.error || 'Withdrawal failed');
      }
    } catch (e) {
      console.error('Withdrawal error', e);
    }
  };

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage user={user} onWatchAd={handleWatchAd} />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/refer" element={<ReferPage user={user} />} />
          <Route path="/wallet" element={<WalletPage user={user} onWithdraw={handleWithdraw} />} />
          <Route path="/profile" element={<ProfilePage user={user} />} />
        </Routes>
      </Layout>
    </Router>
  );
}
