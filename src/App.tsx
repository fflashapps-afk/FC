import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Ticket, 
  User, 
  Globe, 
  HelpCircle, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  Menu,
  X,
  ShieldCheck,
  Info,
  ShoppingBag,
  ExternalLink,
  Zap,
  Lock,
  MessageSquare,
  Newspaper,
  Calendar,
  ArrowRight,
  Check,
  Plus,
  Trash2,
  Edit2,
  Settings,
  Image as ImageIcon,
  Link as LinkIcon
} from 'lucide-react';

type View = 'redeem' | 'shop' | 'news' | 'admin' | 'support';

interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  image: string;
  category: string;
}

interface PromoCode {
  code: string;
  points: number;
  giftImage?: string;
  maxUses?: number;
  maxUsesPerUser?: number;
  sourceSite?: string;
}

interface Channel {
  id: string;
  name: string;
  url: string;
}

const INITIAL_NEWS: NewsItem[] = [];

const INITIAL_CHANNELS: Channel[] = [
  { id: 'c1', name: 'Official FC Rewards', url: 'https://t.me/fcreedem' }
];

const INITIAL_PROMOS: PromoCode[] = [];

interface PointPackage {
  id: string;
  amount: number;
  label: string;
  icon: string;
}

const FC_POINT_IMAGE = "https://redeem-static-prod.ea-mct-live.com/fcm/WebstoreSKU.png";

const POINT_PACKAGES: PointPackage[] = [
  { id: 'p1', amount: 25, label: 'Starter Pack', icon: FC_POINT_IMAGE },
  { id: 'p2', amount: 400, label: 'Pro Pack', icon: FC_POINT_IMAGE },
  { id: 'p3', amount: 500, label: 'Elite Pack', icon: FC_POINT_IMAGE },
  { id: 'p4', amount: 1000, label: 'Master Pack', icon: FC_POINT_IMAGE },
  { id: 'p5', amount: 5000, label: 'Legend Pack', icon: FC_POINT_IMAGE },
  { id: 'p6', amount: 10000, label: 'Ultimate Pack', icon: FC_POINT_IMAGE },
];

export default function App() {
  const [view, setView] = useState<View>('redeem');
  const [uid, setUid] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showTgModal, setShowTgModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<PointPackage | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [receiptData, setReceiptData] = useState<{ uid: string; amount: number; time: string; giftImage?: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [redemptions, setRedemptions] = useState<{ code: string; uid: string }[]>([]);

  // Admin States
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [supportText, setSupportText] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  // Fetch data from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [promosRes, newsRes, channelsRes, settingsRes] = await Promise.all([
          fetch('/api/promocodes'),
          fetch('/api/news'),
          fetch('/api/channels'),
          fetch('/api/settings')
        ]);

        if (promosRes.ok) {
          const data = await promosRes.json();
          setPromos(data.map((p: any) => ({
            code: p.code,
            points: p.points,
            giftImage: p.gift_image,
            maxUses: p.max_uses,
            maxUsesPerUser: p.max_uses_per_user,
            sourceSite: p.source_site
          })));
        }
        if (newsRes.ok) setNewsItems(await newsRes.json());
        if (channelsRes.ok) setChannels(await channelsRes.json());
        if (settingsRes.ok) {
          const settings = await settingsRes.json();
          if (settings.support_text) setSupportText(settings.support_text);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  // Admin Form States
  const [newPromo, setNewPromo] = useState({ code: '', points: '', giftImage: '', maxUses: '', maxUsesPerUser: '', sourceSite: 'Official' });
  const [newNews, setNewNews] = useState({ title: '', excerpt: '', image: '', category: 'PROMO' });
  const [newChannel, setNewChannel] = useState({ name: '', url: '' });
  const [activeAdminTab, setActiveAdminTab] = useState<'promos' | 'news' | 'channels' | 'support'>('promos');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    if (copiedCode) {
      const timer = setTimeout(() => setCopiedCode(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [copiedCode]);

  const GALLERY_IMAGES = [
    'https://picsum.photos/seed/fc1/800/400',
    'https://picsum.photos/seed/fc2/800/400',
    'https://picsum.photos/seed/fc3/800/400',
    'https://picsum.photos/seed/fc4/800/400',
    'https://picsum.photos/seed/fc5/800/400',
    'https://picsum.photos/seed/fc6/800/400',
    'https://picsum.photos/seed/fc7/800/400',
    'https://picsum.photos/seed/fc8/800/400',
    'https://picsum.photos/seed/fc9/800/400',
  ];

  const GIFT_GALLERY = [
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKpXXqJ9X9X9X9W/giphy.gif',
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/l0HlHFRbmaZtBRhXG/giphy.gif',
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKVUn7iM8FMEU24/giphy.gif',
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKpXXqJ9X9X9X9W/giphy.gif',
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/l0HlHFRbmaZtBRhXG/giphy.gif',
    'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6eGZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKVUn7iM8FMEU24/giphy.gif',
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewNews({ ...newNews, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGiftUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPromo({ ...newPromo, giftImage: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const addPromo = async () => {
    if (newPromo.code && newPromo.points) {
      try {
        const res = await fetch('/api/admin/promocodes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: newPromo.code.toUpperCase(),
            reward_name: `${newPromo.points} FC Points`,
            reward_type: 'FC Points',
            points: parseInt(newPromo.points) || 0,
            gift_image: newPromo.giftImage,
            max_uses: newPromo.maxUses ? parseInt(newPromo.maxUses) : 0,
            max_uses_per_user: newPromo.maxUsesPerUser ? parseInt(newPromo.maxUsesPerUser) : 0,
            source_site: newPromo.sourceSite
          })
        });

        if (res.ok) {
          setPromos([...promos, { 
            code: newPromo.code.toUpperCase(), 
            points: parseInt(newPromo.points) || 0,
            giftImage: newPromo.giftImage,
            maxUses: newPromo.maxUses ? parseInt(newPromo.maxUses) : undefined,
            maxUsesPerUser: newPromo.maxUsesPerUser ? parseInt(newPromo.maxUsesPerUser) : undefined,
            sourceSite: newPromo.sourceSite
          }]);
          setNewPromo({ code: '', points: '', giftImage: '', maxUses: '', maxUsesPerUser: '', sourceSite: 'Official' });
        } else {
          const data = await res.json();
          alert(data.message || 'Failed to add promocode');
        }
      } catch (error) {
        console.error('Error adding promo:', error);
      }
    }
  };

  const deletePromo = async (codeToDelete: string) => {
    try {
      const res = await fetch(`/api/admin/promocodes/${codeToDelete}`, { method: 'DELETE' });
      if (res.ok) {
        setPromos(promos.filter(p => p.code !== codeToDelete));
      }
    } catch (error) {
      console.error('Error deleting promo:', error);
    }
  };

  const addNews = async () => {
    if (newNews.title && newNews.excerpt && newNews.image) {
      try {
        const res = await fetch('/api/admin/news', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newNews)
        });

        if (res.ok) {
          const newsRes = await fetch('/api/news');
          if (newsRes.ok) setNewsItems(await newsRes.json());
          setNewNews({ title: '', excerpt: '', image: '', category: 'PROMO' });
        } else {
          const data = await res.json();
          alert(data.message || 'Failed to add news card');
        }
      } catch (error) {
        console.error('Error adding news:', error);
      }
    }
  };

  const deleteNews = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/news/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setNewsItems(newsItems.filter(n => n.id !== id));
      }
    } catch (error) {
      console.error('Error deleting news:', error);
    }
  };

  const addChannel = async () => {
    if (newChannel.name && newChannel.url) {
      try {
        const res = await fetch('/api/admin/channels', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newChannel)
        });

        if (res.ok) {
          const channelsRes = await fetch('/api/channels');
          if (channelsRes.ok) setChannels(await channelsRes.json());
          setNewChannel({ name: '', url: '' });
        } else {
          const data = await res.json();
          alert(data.message || 'Failed to add channel');
        }
      } catch (error) {
        console.error('Error adding channel:', error);
      }
    }
  };

  const deleteChannel = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/channels/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setChannels(channels.filter(c => c.id !== id));
      }
    } catch (error) {
      console.error('Error deleting channel:', error);
    }
  };

  const updateSupportText = async () => {
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'support_text', value: supportText })
      });
      if (res.ok) {
        alert('Support text updated successfully!');
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to update support text');
      }
    } catch (error) {
      console.error('Error updating support text:', error);
    }
  };

  // Validation
  const isUidValid = /^\d{8,12}$/.test(uid);
  const isCodeValid = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isUidValid || !isCodeValid) return;
    
    setStatus('loading');
    setErrorMessage('');
    
    try {
      const res = await fetch('/api/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, promocode: code })
      });

      const data = await res.json();

      if (data.success) {
        setReceiptData({
          uid: uid,
          amount: data.points || 0,
          time: new Date().toLocaleString('en-GB'),
          giftImage: data.giftImage
        });
        setShowReceipt(true);
        setStatus('idle');
      } else {
        setErrorMessage(data.message || 'Invalid redemption code. Please check and try again.');
        setStatus('error');
      }
    } catch (error) {
      setErrorMessage('Server error. Please try again later.');
      setStatus('error');
    }
  };

  const handleClaimPoints = (pkg: PointPackage) => {
    if (!isUidValid) {
      alert('Please enter a valid numeric UID (8-12 digits) first.');
      return;
    }
    
    if (!isSubscribed) {
      setSelectedPackage(pkg);
      setShowTgModal(true);
      return;
    }

    setStatus('loading');
    setTimeout(() => {
      setStatus('success');
      setReceiptData({
        uid: uid,
        amount: pkg.amount,
        time: new Date().toLocaleString('en-GB', { 
          day: '2-digit', 
          month: '2-digit', 
          year: 'numeric', 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit' 
        })
      });
      setShowReceipt(true);
      setStatus('idle');
    }, 2000);
  };

  const verifySubscription = () => {
    setStatus('loading');
    setTimeout(() => {
      setIsSubscribed(true);
      setShowTgModal(false);
      setStatus('idle');
      if (selectedPackage) {
        handleClaimPoints(selectedPackage);
      }
    }, 1500);
  };

  const renderContent = () => {
    switch (view) {
      case 'redeem':
        return (
          <motion.div 
            key="redeem"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="w-full max-w-xl z-10 pt-12"
          >
            <div className="text-center mb-10">
              <div className="inline-block px-4 py-1.5 bg-fc-accent/10 border border-fc-accent/20 rounded-full mb-6">
                <span className="text-[10px] font-black text-fc-accent uppercase tracking-[0.3em]">Season 2024/25 Exclusive</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-display font-bold mb-4 tracking-tight leading-none">
                CLAIM YOUR <br />
                <span className="fc-gradient-text">REWARDS</span>
              </h1>
              <p className="text-gray-400 text-sm md:text-base max-w-md mx-auto leading-relaxed">
                Enter your FC Mobile ID and redemption code to unlock exclusive in-game items and packs.
              </p>
            </div>

            <div className="bg-[#0d1117] border border-fc-border rounded-[2rem] p-8 md:p-12 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.8)] relative overflow-hidden">
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:20px_20px]" />
              
              <form onSubmit={handleRedeem} className="space-y-8 relative z-10">
                <div className="grid grid-cols-1 gap-8">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                        <User size={12} className="text-fc-accent" />
                        FC Mobile ID (UID)
                      </label>
                      <button 
                        type="button" 
                        onClick={() => setShowHelpModal(true)}
                        className="text-[10px] text-fc-accent hover:underline flex items-center gap-1"
                      >
                        <Info size={10} />
                        Where to find?
                      </button>
                    </div>
                    <input 
                      type="text"
                      value={uid}
                      onChange={(e) => setUid(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter your FC Mobile ID (UID)"
                      className={`w-full bg-black/40 border rounded-2xl py-5 px-6 text-lg font-medium focus:outline-none transition-all placeholder:text-gray-700 ${
                        uid && !isUidValid ? 'border-red-500/50 focus:border-red-500' : 'border-fc-border focus:border-fc-accent focus:ring-4 focus:ring-fc-accent/10'
                      }`}
                      disabled={status === 'loading'}
                    />
                    {uid && !isUidValid && <p className="text-[10px] text-red-500 font-bold uppercase tracking-wider">UID must be 8-12 digits</p>}
                  </div>

                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                      <Ticket size={12} className="text-fc-accent" />
                      Redemption Code
                    </label>
                    <input 
                      type="text"
                      value={code}
                      onChange={(e) => {
                        let val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                        if (val.length > 4) val = val.slice(0, 4) + '-' + val.slice(4);
                        if (val.length > 9) val = val.slice(0, 9) + '-' + val.slice(9);
                        setCode(val.slice(0, 14));
                      }}
                      placeholder="XXXX-XXXX-XXXX"
                      className={`w-full bg-black/40 border rounded-2xl py-5 px-6 text-lg font-mono tracking-[0.2em] focus:outline-none transition-all placeholder:text-gray-700 ${
                        code && !isCodeValid ? 'border-red-500/50 focus:border-red-500' : 'border-fc-border focus:border-fc-accent focus:ring-4 focus:ring-fc-accent/10'
                      }`}
                      disabled={status === 'loading'}
                    />
                    {code && !isCodeValid && <p className="text-[10px] text-red-500 font-bold uppercase tracking-wider">Format: XXXX-XXXX-XXXX</p>}
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={!isUidValid || !isCodeValid || status === 'loading'}
                  className={`w-full py-6 rounded-2xl font-black text-sm tracking-[0.2em] transition-all flex items-center justify-center gap-3 shadow-xl ${
                    !isUidValid || !isCodeValid || status === 'loading'
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-fc-accent to-orange-500 text-black hover:scale-[1.02] active:scale-[0.98] hover:shadow-fc-accent/20'
                  }`}
                >
                  {status === 'loading' ? (
                    <div className="w-6 h-6 border-3 border-black/20 border-t-black rounded-full animate-spin" />
                  ) : (
                    <>
                      REDEEM REWARDS
                      <ChevronRight size={20} />
                    </>
                  )}
                </button>

                {/* Status Messages */}
                <AnimatePresence mode="wait">
                  {status === 'success' && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-green-500/10 border border-green-500/20 rounded-2xl p-5 flex items-center gap-4"
                    >
                      <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center shrink-0">
                        <CheckCircle2 className="text-green-500" size={24} />
                      </div>
                      <div>
                        <p className="text-green-500 font-bold text-sm">Redemption Successful!</p>
                        <p className="text-green-500/70 text-xs mt-0.5">Check your in-game mail for your rewards.</p>
                      </div>
                    </motion.div>
                  )}
                  {status === 'error' && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5 flex items-center gap-4"
                    >
                      <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center shrink-0">
                        <AlertCircle className="text-red-500" size={24} />
                      </div>
                      <div>
                        <p className="text-red-500 font-bold text-sm">Action Failed</p>
                        <p className="text-red-500/70 text-xs mt-0.5">{errorMessage || 'Code not found or already used.'}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>
          </motion.div>
        );
      case 'shop':
        return (
          <motion.div 
            key="shop"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="w-full max-w-5xl z-10 pt-12"
          >
            <div className="text-center mb-12">
              <div className="inline-block px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full mb-6">
                <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em]">FC Points Shop</span>
              </div>
              <h1 className="text-6xl md:text-8xl font-display font-bold mb-6 tracking-tight leading-none flex flex-wrap justify-center items-center gap-4">
                FREE <span className="bg-[#f97316] text-white px-6 py-2 inline-block">FC POINTS</span>
              </h1>
              <p className="text-gray-400 text-sm md:text-base max-w-md mx-auto leading-relaxed">
                Claim your free FC Points directly to your UID. Mandatory Telegram subscription required.
              </p>
            </div>

            {/* UID Input for Shop */}
            <div className="max-w-md mx-auto mb-16">
              <div className="bg-[#0a0d12] border border-fc-border p-8 rounded-[2rem] shadow-2xl">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-2">
                    <User size={12} className="text-fc-accent" />
                    TARGET UID
                  </label>
                  <div className="relative">
                    <input 
                      type="text"
                      value={uid}
                      onChange={(e) => setUid(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter your FC Mobile ID (UID)"
                      className={`w-full bg-black/40 border rounded-2xl py-5 px-6 text-lg font-medium focus:outline-none transition-all placeholder:text-gray-400 ${
                        uid && !isUidValid ? 'border-red-500/50 focus:border-red-500' : 'border-fc-border focus:border-fc-accent'
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {POINT_PACKAGES.map((pkg) => (
                <motion.div 
                  key={pkg.id}
                  whileHover={{ y: -5 }}
                  className="bg-[#0d1117] border border-fc-border rounded-[2.5rem] p-10 flex flex-col items-center text-center relative overflow-hidden group"
                >
                  <div className="absolute top-6 right-6 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Zap size={48} className="text-fc-accent" />
                  </div>
                  
                  <div className="relative w-36 h-36 mb-8">
                    <img 
                      src={pkg.icon} 
                      alt="FC Point" 
                      className="w-full h-full object-contain drop-shadow-[0_0_20px_rgba(212,175,55,0.3)]"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <h3 className="text-3xl font-display font-bold mb-2">{pkg.amount.toLocaleString()} FC POINTS</h3>
                  <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] mb-10">{pkg.label}</p>
                  
                  <button 
                    onClick={() => handleClaimPoints(pkg)}
                    disabled={status === 'loading'}
                    className={`w-full py-5 rounded-2xl font-black text-[11px] tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${
                      status === 'loading' 
                        ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                        : 'bg-white/5 border border-white/10 hover:bg-fc-accent hover:text-black hover:border-fc-accent'
                    }`}
                  >
                    {status === 'loading' ? (
                      <>
                        <div className="w-4 h-4 border-2 border-gray-500 border-t-white rounded-full animate-spin" />
                        PROCESSING...
                      </>
                    ) : (
                      isSubscribed ? 'CLAIM NOW' : <><Lock size={14} /> UNLOCK WITH TG</>
                    )}
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        );
      case 'news':
        return (
          <motion.div 
            key="news"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="w-full max-w-5xl z-10 pt-12"
          >
            <div className="text-center mb-12">
              <div className="inline-block px-4 py-1.5 bg-fc-accent/10 border border-fc-accent/20 rounded-full mb-6">
                <span className="text-[10px] font-black text-fc-accent uppercase tracking-[0.3em]">Active Promocodes</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-display font-bold mb-4 tracking-tight leading-none">
                EXCLUSIVE <span className="fc-gradient-text">PROMOS</span>
              </h1>
              <p className="text-gray-400 text-sm md:text-base max-w-md mx-auto leading-relaxed">
                Discover the latest active promocodes to claim free FC Points and exclusive rewards.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {promos.map((promo, idx) => (
                <motion.div 
                  key={idx}
                  whileHover={{ scale: 1.03, y: -5 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="bg-[#0d1117] border border-fc-border rounded-[2.5rem] overflow-hidden group flex flex-col shadow-xl hover:shadow-fc-accent/10 p-8"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 bg-fc-accent/20 rounded-2xl flex items-center justify-center">
                      <Ticket className="text-fc-accent" size={24} />
                    </div>
                    <div className="px-3 py-1 bg-fc-accent/10 border border-fc-accent/20 text-fc-accent text-[10px] font-black uppercase tracking-widest rounded-full">
                      ACTIVE
                    </div>
                  </div>
                  <h3 className="text-2xl font-display font-bold mb-2 text-fc-accent tracking-wider cursor-pointer hover:opacity-80 transition-opacity" onClick={() => {
                    navigator.clipboard.writeText(promo.code);
                    setCopiedCode(promo.code);
                  }}>{promo.code}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed mb-6 flex-1">
                    Redeem this code to receive <span className="text-white font-bold">{promo.points.toLocaleString()} FC Points</span> instantly in your account.
                  </p>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => {
                        setView('redeem');
                        setCode(promo.code);
                      }}
                      className="flex items-center gap-2 text-fc-accent text-xs font-black uppercase tracking-widest group/btn"
                    >
                      Use Code
                      <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(promo.code);
                        setCopiedCode(promo.code);
                      }}
                      className="flex items-center gap-2 text-gray-400 hover:text-white text-xs font-black uppercase tracking-widest transition-colors"
                    >
                      {copiedCode === promo.code ? 'COPIED!' : 'Copy'}
                    </button>
                  </div>
                </motion.div>
              ))}
              
              {/* Also show news items if any */}
              {newsItems.map((item) => (
                <motion.div 
                  key={item.id}
                  whileHover={{ scale: 1.03, y: -5 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="bg-[#0d1117] border border-fc-border rounded-[2.5rem] overflow-hidden group flex flex-col shadow-xl hover:shadow-fc-accent/10"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4 px-3 py-1 bg-fc-accent text-black text-[10px] font-black uppercase tracking-widest rounded-full">
                      {item.category}
                    </div>
                  </div>
                  <div className="p-8 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-4">
                      <Calendar size={12} />
                      {item.date}
                    </div>
                    <h3 className="text-xl font-display font-bold mb-3 group-hover:text-fc-accent transition-colors">{item.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed mb-6 flex-1">{item.excerpt}</p>
                    <button className="flex items-center gap-2 text-fc-accent text-xs font-black uppercase tracking-widest group/btn">
                      Read More
                      <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        );
      case 'support':
        return (
          <motion.div 
            key="support"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="w-full max-w-3xl z-10 pt-12"
          >
            <div className="text-center mb-12">
              <div className="inline-block px-4 py-1.5 bg-fc-accent/10 border border-fc-accent/20 rounded-full mb-6">
                <span className="text-[10px] font-black text-fc-accent uppercase tracking-[0.3em]">Help Center</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-display font-bold mb-4 tracking-tight leading-none">
                CUSTOMER <span className="fc-gradient-text">SUPPORT</span>
              </h1>
            </div>

            <div className="bg-[#0d1117] border border-fc-border rounded-[2.5rem] p-10 md:p-16 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <HelpCircle size={200} />
              </div>
              <div className="relative z-10 space-y-8">
                <div className="space-y-4">
                  <h2 className="text-2xl font-display font-bold text-fc-accent">How can we help?</h2>
                  <p className="text-gray-400 leading-relaxed text-lg">
                    {supportText}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
                  {channels.map(c => (
                    <a 
                      key={c.id}
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-6 bg-white/5 border border-white/10 rounded-2xl hover:bg-fc-accent hover:text-black transition-all group"
                    >
                      <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-60">Official Channel</p>
                      <p className="text-lg font-display font-bold flex items-center justify-between">
                        {c.name}
                        <ExternalLink size={20} className="group-hover:translate-x-1 transition-transform" />
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        );
      case 'admin':
        return (
          <motion.div 
            key="admin"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-6xl z-10 pt-12"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6">
              <div>
                <h1 className="text-4xl font-display font-bold mb-2 tracking-tight">ADMIN <span className="text-fc-accent">PANEL</span></h1>
                <p className="text-gray-500 text-sm uppercase tracking-widest font-bold">Manage your portal content</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setView('redeem')}
                  className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl font-bold text-xs tracking-widest hover:bg-white/10 transition-all"
                >
                  EXIT ADMIN
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mb-8">
              {(['promos', 'news', 'channels', 'support'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveAdminTab(tab)}
                  className={`px-6 py-3 rounded-xl font-bold text-[10px] tracking-widest uppercase transition-all ${
                    activeAdminTab === tab 
                      ? 'bg-fc-accent text-black' 
                      : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-8">
              {activeAdminTab === 'promos' && (
                <div className="bg-[#0d1117] border border-fc-border rounded-[2rem] p-8">
                  <h2 className="text-xl font-display font-bold flex items-center gap-3 mb-8">
                    <Ticket className="text-fc-accent" />
                    MANAGE PROMOCODES
                  </h2>
                  
                  <div className="space-y-6 mb-8 p-6 bg-black/40 border border-fc-border rounded-2xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input 
                        type="text"
                        placeholder="CODE (e.g. FC25-GIFT)"
                        value={newPromo.code}
                        onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                        className="bg-black/60 border border-fc-border rounded-xl px-4 py-3 text-sm focus:border-fc-accent outline-none"
                      />
                      <input 
                        type="number"
                        placeholder="POINTS AMOUNT"
                        value={newPromo.points}
                        onChange={(e) => setNewPromo({ ...newPromo, points: e.target.value })}
                        className="bg-black/60 border border-fc-border rounded-xl px-4 py-3 text-sm focus:border-fc-accent outline-none"
                      />
                      <select 
                        value={newPromo.sourceSite}
                        onChange={(e) => setNewPromo({ ...newPromo, sourceSite: e.target.value })}
                        className="bg-black/60 border border-fc-border rounded-xl px-4 py-3 text-sm focus:border-fc-accent outline-none"
                      >
                        <option value="Official">Official</option>
                        <option value="Partner">Partner</option>
                        <option value="Telegram">Telegram</option>
                        <option value="Website">Website</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">Total Usage Limit (Optional)</label>
                        <input 
                          type="number"
                          placeholder="e.g. 100 (Leave empty for unlimited)"
                          value={newPromo.maxUses}
                          onChange={(e) => setNewPromo({ ...newPromo, maxUses: e.target.value })}
                          className="w-full bg-black/60 border border-fc-border rounded-xl px-4 py-3 text-sm focus:border-fc-accent outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">Limit Per User (Optional)</label>
                        <input 
                          type="number"
                          placeholder="e.g. 1 (Leave empty for unlimited)"
                          value={newPromo.maxUsesPerUser}
                          onChange={(e) => setNewPromo({ ...newPromo, maxUsesPerUser: e.target.value })}
                          className="w-full bg-black/60 border border-fc-border rounded-xl px-4 py-3 text-sm focus:border-fc-accent outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Attach Gift (GIF or Image)</label>
                        <label className="cursor-pointer bg-fc-accent/10 border border-fc-accent/20 text-fc-accent px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-fc-accent hover:text-black transition-all">
                          Upload Gift File
                          <input type="file" accept="image/*" className="hidden" onChange={handleGiftUpload} />
                        </label>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {GIFT_GALLERY.map((img, i) => (
                          <button 
                            key={i}
                            onClick={() => setNewPromo({ ...newPromo, giftImage: img })}
                            className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${newPromo.giftImage === img ? 'border-fc-accent scale-95' : 'border-transparent opacity-50 hover:opacity-100'}`}
                          >
                            <img src={img} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                      {newPromo.giftImage && (
                        <div className="flex items-center gap-3 p-3 bg-fc-accent/5 border border-fc-accent/20 rounded-xl">
                          <div className="w-12 h-12 rounded bg-gray-800 overflow-hidden">
                            <img src={newPromo.giftImage} className="w-full h-full object-cover" />
                          </div>
                          <p className="text-[10px] font-bold text-fc-accent uppercase">Gift Attached</p>
                          <button onClick={() => setNewPromo({ ...newPromo, giftImage: '' })} className="ml-auto text-red-500 hover:text-red-400">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>

                    <button 
                      onClick={addPromo}
                      className="w-full py-4 bg-fc-accent text-black font-bold text-xs tracking-widest rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      ADD PROMOCODE
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {promos.map((p, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-black/40 border border-fc-border rounded-xl">
                        <div>
                          <p className="font-mono font-bold text-fc-accent">{p.code}</p>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
                            <p className="text-[9px] text-gray-500 uppercase font-bold">{p.points.toLocaleString()} FC POINTS • {p.sourceSite}</p>
                            {p.maxUses ? (
                              <p className="text-[9px] text-blue-400 uppercase font-bold">Limit: {p.maxUses}</p>
                            ) : null}
                            {p.maxUsesPerUser ? (
                              <p className="text-[9px] text-orange-400 uppercase font-bold">Per User: {p.maxUsesPerUser}</p>
                            ) : null}
                          </div>
                        </div>
                        <button 
                          onClick={() => deletePromo(p.code)}
                          className="text-red-500 hover:text-red-400 p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeAdminTab === 'news' && (
                <div className="bg-[#0d1117] border border-fc-border rounded-[2rem] p-8">
                  <h2 className="text-xl font-display font-bold flex items-center gap-3 mb-8">
                    <Newspaper className="text-fc-accent" />
                    MANAGE NEWS CARDS
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 p-6 bg-black/40 border border-fc-border rounded-2xl">
                    <input 
                      type="text"
                      placeholder="TITLE"
                      value={newNews.title}
                      onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
                      className="bg-black/60 border border-fc-border rounded-xl px-4 py-3 text-sm focus:border-fc-accent outline-none"
                    />
                    <div className="md:col-span-2 space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Image Source (Gallery or Upload)</label>
                        <label className="cursor-pointer bg-fc-accent/10 border border-fc-accent/20 text-fc-accent px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-fc-accent hover:text-black transition-all">
                          Upload File
                          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                        </label>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {GALLERY_IMAGES.map((img, i) => (
                          <button 
                            key={i}
                            onClick={() => setNewNews({ ...newNews, image: img })}
                            className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all ${newNews.image === img ? 'border-fc-accent scale-95' : 'border-transparent opacity-50 hover:opacity-100'}`}
                          >
                            <img src={img} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                      {newNews.image && newNews.image.startsWith('data:') && (
                        <div className="flex items-center gap-3 p-3 bg-fc-accent/5 border border-fc-accent/20 rounded-xl">
                          <div className="w-12 h-8 rounded bg-gray-800 overflow-hidden">
                            <img src={newNews.image} className="w-full h-full object-cover" />
                          </div>
                          <p className="text-[10px] font-bold text-fc-accent uppercase">Custom Image Uploaded</p>
                          <button onClick={() => setNewNews({ ...newNews, image: '' })} className="ml-auto text-red-500 hover:text-red-400">
                            <X size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                    <input 
                      type="text"
                      placeholder="OR ENTER CUSTOM IMAGE URL"
                      value={newNews.image.startsWith('data:') ? 'Custom Uploaded Image' : newNews.image}
                      onChange={(e) => setNewNews({ ...newNews, image: e.target.value })}
                      className="bg-black/60 border border-fc-border rounded-xl px-4 py-3 text-sm focus:border-fc-accent outline-none md:col-span-2"
                      readOnly={newNews.image.startsWith('data:')}
                    />
                    <textarea 
                      placeholder="EXCERPT / DESCRIPTION"
                      value={newNews.excerpt}
                      onChange={(e) => setNewNews({ ...newNews, excerpt: e.target.value })}
                      className="bg-black/60 border border-fc-border rounded-xl px-4 py-3 text-sm focus:border-fc-accent outline-none md:col-span-2 h-24"
                    />
                    <select 
                      value={newNews.category}
                      onChange={(e) => setNewNews({ ...newNews, category: e.target.value })}
                      className="bg-black/60 border border-fc-border rounded-xl px-4 py-3 text-sm focus:border-fc-accent outline-none"
                    >
                      <option value="PROMO">PROMO</option>
                      <option value="UPDATE">UPDATE</option>
                      <option value="EVENT">EVENT</option>
                    </select>
                    <button 
                      onClick={addNews}
                      className="bg-fc-accent text-black font-bold text-xs tracking-widest rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      ADD NEWS CARD
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {newsItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 p-4 bg-black/40 border border-fc-border rounded-xl">
                        <img src={item.image} className="w-16 h-16 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate">{item.title}</p>
                          <p className="text-[10px] text-gray-500">{item.date} • {item.category}</p>
                        </div>
                        <button 
                          onClick={() => deleteNews(item.id)}
                          className="text-red-500 hover:text-red-400 p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeAdminTab === 'channels' && (
                <div className="bg-[#0d1117] border border-fc-border rounded-[2rem] p-8">
                  <h2 className="text-xl font-display font-bold flex items-center gap-3 mb-8">
                    <MessageSquare className="text-fc-accent" />
                    MANAGE TG CHANNELS
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 p-6 bg-black/40 border border-fc-border rounded-2xl">
                    <input 
                      type="text"
                      placeholder="CHANNEL NAME"
                      value={newChannel.name}
                      onChange={(e) => setNewChannel({ ...newChannel, name: e.target.value })}
                      className="bg-black/60 border border-fc-border rounded-xl px-4 py-3 text-sm focus:border-fc-accent outline-none"
                    />
                    <input 
                      type="text"
                      placeholder="TELEGRAM URL"
                      value={newChannel.url}
                      onChange={(e) => setNewChannel({ ...newChannel, url: e.target.value })}
                      className="bg-black/60 border border-fc-border rounded-xl px-4 py-3 text-sm focus:border-fc-accent outline-none"
                    />
                    <button 
                      onClick={addChannel}
                      className="bg-fc-accent text-black font-bold text-xs tracking-widest rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      ADD CHANNEL
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {channels.map((c) => (
                      <div key={c.id} className="flex items-center justify-between p-4 bg-black/40 border border-fc-border rounded-xl">
                        <div className="min-w-0">
                          <p className="font-bold text-sm truncate">{c.name}</p>
                          <p className="text-[10px] text-blue-400 truncate">{c.url}</p>
                        </div>
                        <button 
                          onClick={() => deleteChannel(c.id)}
                          className="text-red-500 hover:text-red-400 p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeAdminTab === 'support' && (
                <div className="bg-[#0d1117] border border-fc-border rounded-[2rem] p-8">
                  <h2 className="text-xl font-display font-bold flex items-center gap-3 mb-8">
                    <HelpCircle className="text-fc-accent" />
                    EDIT SUPPORT INFO
                  </h2>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Support Message</label>
                    <textarea 
                      value={supportText}
                      onChange={(e) => setSupportText(e.target.value)}
                      className="w-full h-48 bg-black/40 border border-fc-border rounded-2xl p-6 text-sm focus:border-fc-accent outline-none transition-colors leading-relaxed"
                      placeholder="Enter support description..."
                    />
                    <div className="flex justify-end">
                      <button 
                        onClick={updateSupportText}
                        className="px-6 py-3 bg-fc-accent text-black font-bold text-xs tracking-widest rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                      >
                        SAVE CHANGES
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#05070a] text-white font-sans selection:bg-fc-accent selection:text-black">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#0d1117]/80 backdrop-blur-md border-b border-fc-border px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div 
            className="flex items-center gap-3 cursor-pointer group" 
            onClick={() => {
              if (view === 'admin') setView('redeem');
              else setShowAdminLogin(true);
            }}
          >
            <div className="w-14 h-14 relative group-active:scale-95 transition-transform">
              <img 
                src="/logo.png" 
                alt="FC Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-xl leading-none tracking-tight">REWARDS</span>
              <span className="text-[9px] text-fc-accent font-black tracking-[0.2em] uppercase">Official Portal</span>
            </div>
          </div>
          
          <div className="hidden lg:flex items-center gap-8 text-xs font-bold tracking-widest text-gray-400">
            <button 
              onClick={() => setView('redeem')}
              className={`hover:text-fc-accent transition-colors flex items-center gap-2 ${view === 'redeem' ? 'text-fc-accent' : ''}`}
            >
              <Ticket size={14} />
              REDEEM
            </button>
            <button 
              onClick={() => setView('shop')}
              className={`hover:text-fc-accent transition-colors flex items-center gap-2 ${view === 'shop' ? 'text-fc-accent' : ''}`}
            >
              <ShoppingBag size={14} />
              SHOP
            </button>
            <button 
              onClick={() => setView('news')}
              className={`hover:text-fc-accent transition-colors flex items-center gap-2 ${view === 'news' ? 'text-fc-accent' : ''}`}
            >
              <Newspaper size={14} />
              NEWS
            </button>
            <button 
              onClick={() => setView('support')}
              className={`hover:text-fc-accent transition-colors flex items-center gap-2 ${view === 'support' ? 'text-fc-accent' : ''}`}
            >
              <HelpCircle size={14} />
              SUPPORT
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-white/5 rounded-full transition-colors hidden sm:block">
            <Globe size={20} className="text-gray-400" />
          </button>
          
          <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-transparent border border-fc-accent/40 rounded-lg">
            <ShieldCheck size={14} className="text-fc-accent" />
            <span className="text-[10px] font-bold text-fc-accent uppercase tracking-wider">Secure Connection</span>
          </div>

          <button 
            className="lg:hidden p-2 text-gray-400"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#0d1117] border-b border-fc-border overflow-hidden"
          >
            <div className="p-6 flex flex-col gap-6 font-bold text-sm tracking-widest">
              <button onClick={() => { setView('redeem'); setIsMenuOpen(false); }} className="text-left text-gray-400 hover:text-fc-accent flex items-center gap-2">
                <Ticket size={14} />
                REDEEM
              </button>
              <button onClick={() => { setView('shop'); setIsMenuOpen(false); }} className="text-left text-gray-400 hover:text-fc-accent flex items-center gap-2">
                <ShoppingBag size={14} />
                SHOP
              </button>
              <button onClick={() => { setView('news'); setIsMenuOpen(false); }} className="text-left text-gray-400 hover:text-fc-accent flex items-center gap-2">
                <Newspaper size={14} />
                NEWS
              </button>
              <button onClick={() => { setView('support'); setIsMenuOpen(false); }} className="text-left text-gray-400 hover:text-fc-accent flex items-center gap-2">
                <HelpCircle size={14} />
                SUPPORT
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center p-6 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[5%] right-[-15%] w-[800px] h-[800px] bg-[#0a0d12] rounded-full" />
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-fc-accent/5 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full" />
        </div>
        
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </main>

      {/* Admin Login Modal */}
      <AnimatePresence>
        {showAdminLogin && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/95 backdrop-blur-xl"
              onClick={() => setShowAdminLogin(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#0d1117] border border-fc-border w-full max-w-sm rounded-[2.5rem] p-10 relative z-10 shadow-2xl"
            >
              <div className="text-center space-y-6">
                <div className="w-16 h-16 bg-fc-accent/20 rounded-2xl flex items-center justify-center mx-auto">
                  <Lock size={32} className="text-fc-accent" />
                </div>
                <div>
                  <h2 className="text-xl font-display font-bold mb-1">ADMIN ACCESS</h2>
                  <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Enter secret code to continue</p>
                </div>
                <input 
                  type="password"
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/40 border border-fc-border rounded-xl py-4 px-6 text-center text-lg tracking-[0.5em] focus:border-fc-accent outline-none transition-colors"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (adminPass === '20092009D') {
                        setView('admin');
                        setShowAdminLogin(false);
                        setAdminPass('');
                      } else {
                        alert('Invalid Code');
                      }
                    }
                  }}
                />
                <button 
                  onClick={() => {
                    if (adminPass === '20092009D') {
                      setView('admin');
                      setShowAdminLogin(false);
                      setAdminPass('');
                    } else {
                      alert('Invalid Code');
                    }
                  }}
                  className="w-full py-4 bg-fc-accent text-black rounded-xl font-black text-xs tracking-widest hover:scale-[1.02] transition-transform"
                >
                  UNLOCK PANEL
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Receipt Modal */}
      <AnimatePresence>
        {showReceipt && receiptData && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
              onClick={() => setShowReceipt(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="bg-white text-black w-full max-w-sm rounded-[2rem] overflow-hidden relative z-10 shadow-2xl"
            >
              {/* Receipt Header */}
              <div className="bg-fc-accent p-8 text-center relative">
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
                  <Check className="text-green-600" size={24} strokeWidth={4} />
                </div>
                <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mx-auto mb-4">
                  <span className="font-display font-black text-fc-accent text-xl italic">FC</span>
                </div>
                <h2 className="text-black font-display font-black text-xl tracking-tight">TRANSACTION SUCCESS</h2>
              </div>

              {/* Receipt Body */}
              <div className="p-8 pt-12 space-y-6">
                <div className="text-center">
                  <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Amount Sent</p>
                  <p className="text-4xl font-display font-black tracking-tight">{receiptData.amount.toLocaleString()} <span className="text-lg">FC POINTS</span></p>
                </div>

                {receiptData.giftImage && (
                  <div className="space-y-3">
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest text-center">Bonus Gift Included</p>
                    <div className="w-full aspect-video rounded-2xl overflow-hidden border border-gray-100 shadow-inner">
                      <img src={receiptData.giftImage} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  </div>
                )}

                <div className="space-y-4 border-t border-dashed border-gray-200 pt-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Target UID</span>
                    <span className="text-sm font-mono font-bold">{receiptData.uid}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Date & Time</span>
                    <span className="text-sm font-bold">{receiptData.time}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Source</span>
                    <span className="text-sm font-bold text-blue-600">FC REWARDS OFFICIAL</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Status</span>
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[9px] font-black rounded-full uppercase tracking-widest">Delivered</span>
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    onClick={() => setShowReceipt(false)}
                    className="w-full py-4 bg-black text-white rounded-xl font-black text-xs tracking-widest hover:bg-gray-900 transition-all"
                  >
                    CLOSE RECEIPT
                  </button>
                </div>
              </div>

              {/* Decorative edge */}
              <div className="flex justify-between px-4 pb-2">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="w-4 h-4 bg-[#05070a] rounded-full -mb-4" />
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Telegram Modal */}
      <AnimatePresence>
        {showTgModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowTgModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#0d1117] border border-fc-border w-full max-w-md rounded-[2.5rem] p-10 relative z-10 shadow-2xl"
            >
              <div className="text-center space-y-6">
                <div className="w-20 h-20 bg-blue-500/20 rounded-3xl flex items-center justify-center mx-auto">
                  <MessageSquare size={40} className="text-blue-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-display font-bold mb-2">Subscription Required</h2>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    To prevent bot abuse, you must subscribe to our official Telegram channel to claim free points.
                  </p>
                </div>

                <div className="space-y-3">
                  {channels.map((c) => (
                    <a 
                      key={c.id}
                      href={c.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full py-5 bg-blue-500 text-white rounded-2xl font-black text-sm tracking-widest flex items-center justify-center gap-3 hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20"
                    >
                      JOIN {c.name.toUpperCase()}
                      <ExternalLink size={18} />
                    </a>
                  ))}
                  <button 
                    onClick={verifySubscription}
                    disabled={status === 'loading'}
                    className="w-full py-5 bg-white/5 border border-white/10 text-white rounded-2xl font-black text-sm tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-3"
                  >
                    {status === 'loading' ? 'VERIFYING...' : 'I HAVE SUBSCRIBED'}
                  </button>
                </div>

                <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">
                  Verification takes 5-10 seconds
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Help Modal */}
      <AnimatePresence>
        {showHelpModal && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/95 backdrop-blur-xl"
              onClick={() => setShowHelpModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#0d1117] border border-fc-border w-full max-w-2xl rounded-[2.5rem] overflow-hidden relative z-10 shadow-2xl"
            >
              <div className="flex flex-col md:flex-row h-full">
                {/* Left Side: Visual Guide */}
                <div className="w-full md:w-1/2 bg-fc-accent/5 p-8 border-b md:border-b-0 md:border-r border-fc-border flex flex-col justify-center items-center text-center">
                  <div className="w-20 h-20 bg-fc-accent/20 rounded-3xl flex items-center justify-center mb-6">
                    <HelpCircle size={40} className="text-fc-accent" />
                  </div>
                  <h3 className="text-2xl font-display font-bold mb-4">GUIDE CENTER</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Follow these simple steps to find your unique ID and learn about our reward system.
                  </p>
                  
                  <div className="mt-8 space-y-4 w-full">
                    <div className="flex items-center gap-4 p-4 bg-black/40 border border-fc-border rounded-2xl">
                      <div className="w-8 h-8 bg-fc-accent text-black rounded-full flex items-center justify-center font-black text-xs shrink-0">1</div>
                      <p className="text-left text-[11px] font-bold uppercase tracking-wider">Open FC Mobile Settings</p>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-black/40 border border-fc-border rounded-2xl">
                      <div className="w-8 h-8 bg-fc-accent text-black rounded-full flex items-center justify-center font-black text-xs shrink-0">2</div>
                      <p className="text-left text-[11px] font-bold uppercase tracking-wider">Copy your UID from profile</p>
                    </div>
                  </div>
                </div>

                {/* Right Side: Information */}
                <div className="w-full md:w-1/2 p-10 space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-fc-accent">
                      <User size={20} />
                      <h4 className="font-display font-bold text-lg uppercase tracking-tight">How to find UID?</h4>
                    </div>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      Your <span className="text-white font-bold">UID (User ID)</span> is a unique 8-12 digit number assigned to your account. You can find it by tapping the <span className="text-fc-accent font-bold">Settings Gear</span> icon in the top right of the main menu, then selecting <span className="text-white font-bold">"Copy UID"</span>.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-fc-accent">
                      <Zap size={20} />
                      <h4 className="font-display font-bold text-lg uppercase tracking-tight">What can Promos do?</h4>
                    </div>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      Promocodes allow you to unlock <span className="text-white font-bold">Exclusive Rewards</span> including:
                    </p>
                    <ul className="grid grid-cols-1 gap-2">
                      <li className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-gray-300">
                        <CheckCircle2 size={14} className="text-green-500" />
                        Free FC Points
                      </li>
                      <li className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-gray-300">
                        <CheckCircle2 size={14} className="text-green-500" />
                        Player Packs & Items
                      </li>
                      <li className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-gray-300">
                        <CheckCircle2 size={14} className="text-green-500" />
                        Limited Edition Kits
                      </li>
                    </ul>
                  </div>

                  <button 
                    onClick={() => setShowHelpModal(false)}
                    className="w-full py-5 bg-fc-accent text-black rounded-2xl font-black text-xs tracking-[0.2em] hover:scale-[1.02] transition-all shadow-lg shadow-fc-accent/20"
                  >
                    UNDERSTOOD
                  </button>
                </div>
              </div>
              
              <button 
                onClick={() => setShowHelpModal(false)}
                className="absolute top-6 right-6 p-2 text-gray-500 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-[#05070a] border-t border-fc-border py-16 px-6 md:px-12 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center gap-10">
          <div className="flex items-center gap-3 opacity-30 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="font-display font-black text-black text-lg italic">FC</span>
            </div>
            <span className="font-display font-bold text-lg tracking-tight">REWARDS</span>
          </div>
          
          <p className="text-[10px] text-gray-600 max-w-2xl leading-relaxed uppercase tracking-widest">
            © 2024 Electronic Arts Inc. EA, EA SPORTS, the EA SPORTS logo, FC, the FC logo and Ultimate Team are trademarks of Electronic Arts Inc. All rights reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-8 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">
            <a href="#" className="hover:text-fc-accent transition-colors">Cookie Settings</a>
            <a href="#" className="hover:text-fc-accent transition-colors">Legal Notices</a>
            <a href="#" className="hover:text-fc-accent transition-colors">Contact Us</a>
            {channels.map(c => (
              <a key={c.id} href={c.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-400 transition-colors">{c.name}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
