import React, { useState, useEffect, useMemo } from 'react';
import {
  Layout,
  Settings,
  Users,
  MapPin,
  DollarSign,
  Coffee,
  Camera,
  List,
  Calendar as CalendarIcon,
  Gift,
  Heart,
  Map,
  Edit3,
  Sun,
  User,
  Home,
  Briefcase,
  Menu,
  X,
  Star,
  Plus,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Upload,
  Download,
  CheckCircle,
  Circle,
  Clock,
  Book,
  UserCheck,
  Image as ImageIcon,
  BookOpen,
  Truck,
  Mail,
  Music,
  CheckSquare,
  Info,
} from 'lucide-react';

function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Local storage error:', error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error('Local storage set error:', error);
    }
  };

  return [storedValue, setValue];
}

// Image compression to prevent LocalStorage QuotaExceeded errors (5MB limit)
const compressImage = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      // We use the native browser Image constructor here,
      // which is why the lucide icon is aliased to ImageIcon
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 600;
        const MAX_HEIGHT = 600;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        // Compress to low-quality WebP or JPEG for storage
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
    };
  });
};

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'SEK', symbol: 'kr', name: 'Swedish Krona' },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar' },
  { code: 'MXN', symbol: '$', name: 'Mexican Peso' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar' },
  { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone' },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won' },
  { code: 'TRY', symbol: '₺', name: 'Turkish Lira' },
  { code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
];

const THEMES = [
  {
    id: 'clean-girl',
    name: 'Clean Girl',
    bg: '#FDFBF7',
    card: '#FFFFFF',
    text: '#2A2A2A',
    textMuted: '#8A8A8A',
    accent: '#D4C5B9',
    accentText: '#2A2A2A',
    border: '#EAE6E1',
    radius: '1.5rem',
    inputBg: '#F8F6F2',
  },
  {
    id: 'dark-aura',
    name: 'Dark Aura',
    bg: '#0A0A0A',
    card: '#141414',
    text: '#F5F5F5',
    textMuted: '#888888',
    accent: '#7C3AED',
    accentText: '#FFFFFF',
    border: '#262626',
    radius: '1.5rem',
    inputBg: '#1A1A1A',
  },
  {
    id: 'matcha',
    name: 'Matcha',
    bg: '#F4F6F0',
    card: '#FFFFFF',
    text: '#2C3A2B',
    textMuted: '#7A8C78',
    accent: '#A3B18A',
    accentText: '#FFFFFF',
    border: '#DDE3D5',
    radius: '2rem',
    inputBg: '#F0F2EB',
  },
  {
    id: 'coquette',
    name: 'Coquette',
    bg: '#FFF5F7',
    card: '#FFFFFF',
    text: '#4A1C25',
    textMuted: '#A87C85',
    accent: '#FFB6C1',
    accentText: '#4A1C25',
    border: '#FFE4E8',
    radius: '2rem',
    inputBg: '#FFF0F3',
  },
  {
    id: 'brutalist',
    name: 'Brutalist',
    bg: '#EEEEEE',
    card: '#FFFFFF',
    text: '#000000',
    textMuted: '#666666',
    accent: '#FF3366',
    accentText: '#FFFFFF',
    border: '#000000',
    radius: '0px',
    inputBg: '#FFFFFF',
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    bg: '#0F172A',
    card: '#1E293B',
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    accent: '#38BDF8',
    accentText: '#020617',
    border: '#334155',
    radius: '1.2rem',
    inputBg: '#0F172A',
  },
  {
    id: 'vanilla',
    name: 'Vanilla Bean',
    bg: '#F5EBE1',
    card: '#FAF5F0',
    text: '#4A3B32',
    textMuted: '#9C8F85',
    accent: '#C8A991',
    accentText: '#FFFFFF',
    border: '#E8DCCF',
    radius: '1.5rem',
    inputBg: '#F0E5DB',
  },
  {
    id: 'earthy',
    name: 'Earthy Minimal',
    bg: '#EFECE7',
    card: '#F7F5F2',
    text: '#3E3935',
    textMuted: '#98928D',
    accent: '#8C7A6B',
    accentText: '#FFFFFF',
    border: '#DFDCD7',
    radius: '1rem',
    inputBg: '#E9E5E0',
  },
  {
    id: 'midnight',
    name: 'Midnight Lux',
    bg: '#121212',
    card: '#1C1C1C',
    text: '#E0E0E0',
    textMuted: '#757575',
    accent: '#D4AF37',
    accentText: '#121212',
    border: '#333333',
    radius: '1rem',
    inputBg: '#2A2A2A',
  },
  {
    id: 'blush',
    name: 'Soft Blush',
    bg: '#FFF0F5',
    card: '#FFFFFF',
    text: '#5D4037',
    textMuted: '#A1887F',
    accent: '#FFB6C1',
    accentText: '#5D4037',
    border: '#FCE4EC',
    radius: '2rem',
    inputBg: '#FFF5F8',
  },
];

const NAV_CATEGORIES = [
  {
    title: 'Welcome & Setup',
    items: [
      {
        id: 'guide',
        label: 'How to use this app',
        icon: BookOpen,
        type: 'guide',
      },
      { id: 'dashboard', label: 'Dashboard', icon: Layout, type: 'dashboard' },
      {
        id: 'setup',
        label: 'Setup, Themes & Backup',
        icon: Settings,
        type: 'setup',
      },
      {
        id: 'budget',
        label: 'Budget Planner',
        icon: DollarSign,
        type: 'budget',
      },
      {
        id: 'calendar',
        label: 'Smart Calendar',
        icon: CalendarIcon,
        type: 'calendar',
      },
    ],
  },
  {
    title: 'Events & Planners',
    items: [
      {
        id: 'engagement',
        label: 'Engagement Planner',
        icon: Heart,
        type: 'event-planner',
      },
      {
        id: 'bridal-shower',
        label: 'Bridal Shower Planner',
        icon: Coffee,
        type: 'event-planner',
      },
      {
        id: 'bachelor',
        label: 'Bachelor(ette) Planner',
        icon: Star,
        type: 'event-planner',
      },
      {
        id: 'honeymoon',
        label: 'Honeymoon Planner',
        icon: Map,
        type: 'event-planner',
      },
    ],
  },
  {
    title: 'Tasks & Logistics',
    items: [
      { id: 'checklist', label: 'Master Checklist', icon: List, type: 'tasks' },
      {
        id: 'itinerary',
        label: 'Day-Of Itinerary',
        icon: Clock,
        type: 'itinerary',
      },
      { id: 'binder', label: 'Wedding Day Binder', icon: Book, type: 'tasks' },
      { id: 'packing', label: 'Packing List', icon: Briefcase, type: 'tasks' },
      {
        id: 'transportation',
        label: 'Transportation',
        icon: Truck,
        type: 'items',
      },
      {
        id: 'accomodation',
        label: 'Accommodations',
        icon: Home,
        type: 'items',
      },
    ],
  },
  {
    title: 'People & Seating',
    items: [
      { id: 'guests', label: 'Guest List', icon: Users, type: 'people' },
      {
        id: 'reception-seating',
        label: 'Reception Seating',
        icon: Users,
        type: 'people',
      },
      {
        id: 'rehearsal-seating',
        label: 'Rehearsal Dinner Seating',
        icon: Users,
        type: 'people',
      },
      {
        id: 'wedding-party',
        label: 'Wedding Party',
        icon: UserCheck,
        type: 'people',
      },
    ],
  },
  {
    title: 'Venues & Vendors',
    items: [
      { id: 'venue', label: 'Venue Options', icon: MapPin, type: 'vendors' },
      { id: 'vendors', label: 'Vendor Team', icon: Briefcase, type: 'vendors' },
    ],
  },
  {
    title: 'Design, Details & Items',
    items: [
      {
        id: 'moodboard',
        label: 'URL Moodboard',
        icon: Edit3,
        type: 'moodboard',
      },
      {
        id: 'gallery',
        label: 'Local Wedding Gallery',
        icon: ImageIcon,
        type: 'gallery',
      },
      { id: 'decor', label: 'Decor', icon: Star, type: 'items' },
      { id: 'floral', label: 'Florals', icon: Sun, type: 'items' },
      { id: 'attire', label: 'Attire & Makeup', icon: User, type: 'items' },
      { id: 'food', label: 'Food & Drinks', icon: Coffee, type: 'items' },
      { id: 'music', label: 'Music & Playlists', icon: Music, type: 'tasks' },
      {
        id: 'photos',
        label: 'Photography Shot List',
        icon: Camera,
        type: 'tasks',
      },
      { id: 'activities', label: 'Activities', icon: Star, type: 'tasks' },
    ],
  },
  {
    title: 'Gifts & Stationery',
    items: [
      {
        id: 'stationery',
        label: 'Stationery Tracker',
        icon: Mail,
        type: 'items',
      },
      {
        id: 'savethedate',
        label: 'Save the Dates',
        icon: Mail,
        type: 'people',
      },
      { id: 'registry', label: 'Registry Items', icon: Gift, type: 'items' },
      {
        id: 'party-gifts',
        label: 'Wedding Party Gifts',
        icon: Gift,
        type: 'items',
      },
      {
        id: 'gifts-thanks',
        label: 'Gifts Received & Thanks',
        icon: Heart,
        type: 'people',
      },
    ],
  },
];

const FLAT_NAV = NAV_CATEGORIES.flatMap((cat) => cat.items);

const BentoCard = ({
  children,
  className = '',
  noPadding = false,
  style = {},
}) => (
  <div
    className={`theme-card flex flex-col transition-all duration-300 ${
      noPadding ? '' : 'p-6 md:p-8'
    } ${className}`}
    style={style}
  >
    {children}
  </div>
);

const Input = ({ className = '', ...props }) => (
  <input
    {...props}
    className={`w-full theme-input rounded-2xl py-3 px-4 outline-none focus-ring-accent transition-all font-sans ${className}`}
  />
);

const Select = ({ children, className = '', ...props }) => (
  <select
    {...props}
    className={`w-full theme-input rounded-2xl py-3 px-4 outline-none focus-ring-accent appearance-none cursor-pointer font-sans ${className}`}
  >
    {children}
  </select>
);

const Button = ({
  children,
  variant = 'primary',
  className = '',
  ...props
}) => {
  const base =
    'font-bold rounded-2xl px-6 py-3 transition-all flex items-center justify-center gap-2 outline-none cursor-pointer';
  const styles = {
    primary:
      'bg-accent text-accent-text hover:opacity-90 shadow-sm border border-transparent',
    outline:
      'bg-transparent border-2 border-theme text-main hover-border-accent',
    ghost:
      'bg-transparent text-muted hover-text-main hover-bg-input border border-transparent',
  };
  return (
    <button {...props} className={`${base} ${styles[variant]} ${className}`}>
      {children}
    </button>
  );
};

const GuideView = () => (
  <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
    <div className="mb-8">
      <h1 className="text-4xl md:text-5xl font-serif text-main">
        How to use this app
      </h1>
      <p className="text-muted font-medium mt-2">
        Welcome to your ultimate offline wedding planner.
      </p>
    </div>

    <BentoCard
      className="bg-accent border-none text-accent-text"
      style={{ borderColor: 'transparent' }}
    >
      <h3 className="text-2xl font-serif font-bold mb-4 flex items-center gap-3">
        <Star /> 100% Private & Offline
      </h3>
      <p className="opacity-90 leading-relaxed font-medium">
        This application runs entirely inside your computer or phone's web
        browser.{' '}
        <strong>It does not use the internet or save data to the cloud.</strong>{' '}
        This means your wedding data is completely secure, private, and cannot
        be accessed by anyone else.
      </p>
    </BentoCard>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <BentoCard>
        <div className="w-12 h-12 rounded-full bg-input text-main flex items-center justify-center mb-4">
          <Settings size={24} />
        </div>
        <h3 className="text-xl font-bold text-main mb-2">
          1. Setup & Personalize
        </h3>
        <p className="text-muted leading-relaxed">
          Head to the <strong>Setup & Themes</strong> tab first. Enter your
          names, pick your preferred currency, and choose an aesthetic theme.
          Your chosen currency will automatically apply to the Budget Planner.
        </p>
      </BentoCard>

      <BentoCard>
        <div className="w-12 h-12 rounded-full bg-input text-main flex items-center justify-center mb-4">
          <DollarSign size={24} />
        </div>
        <h3 className="text-xl font-bold text-main mb-2">2. Set Your Budget</h3>
        <p className="text-muted leading-relaxed">
          Open the <strong>Budget Planner</strong>. Enter your Total Available
          Cash. As you add expenses, the app will automatically calculate your
          spending and show you if you are under or over budget. You can click
          on the "Actual Cost" column to edit spent money.
        </p>
      </BentoCard>

      <BentoCard>
        <div className="w-12 h-12 rounded-full bg-input text-main flex items-center justify-center mb-4">
          <Layout size={24} />
        </div>
        <h3 className="text-xl font-bold text-main mb-2">
          3. Explore The Trackers
        </h3>
        <p className="text-muted leading-relaxed">
          The left menu has specific smart trackers for everything. Use the{' '}
          <strong>Guest List</strong> to track RSVPs, the{' '}
          <strong>Day-Of Itinerary</strong> to build a chronological timeline,
          and the <strong>Food & Drinks</strong> tab to manage catering items
          and their costs.
        </p>
      </BentoCard>

      <BentoCard>
        <div className="w-12 h-12 rounded-full bg-input text-main flex items-center justify-center mb-4">
          <Upload size={24} />
        </div>
        <h3 className="text-xl font-bold text-main mb-2">
          4. Syncing to your Phone
        </h3>
        <p className="text-muted leading-relaxed">
          Because this app is 100% offline, automatic live syncing is not
          possible. To use this on your phone: Go to{' '}
          <strong>Setup & Themes</strong>, click <strong>Export Backup</strong>,
          email the file to your phone, open the app on your phone, and click{' '}
          <strong>Import Backup</strong>.
        </p>
      </BentoCard>
    </div>
  </div>
);

const GalleryView = ({ photos = [], onUpdate }) => {
  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    // Process images sequentially to avoid locking the UI completely
    const processedPhotos = [];
    for (const file of files) {
      if (file.type.startsWith('image/')) {
        const base64Data = await compressImage(file);
        processedPhotos.push({
          id: Date.now().toString() + Math.random(),
          url: base64Data,
        });
      }
    }

    onUpdate([...processedPhotos, ...photos]);
    e.target.value = ''; // Reset input
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-serif text-main">
          Local Gallery
        </h1>
        <p className="text-muted font-medium mt-2">
          Upload images directly from your device.
        </p>
      </div>

      <BentoCard noPadding>
        <div className="p-6 border-b border-theme flex flex-col md:flex-row gap-4 justify-between items-center bg-input/30">
          <p className="text-sm font-medium text-muted">
            <Info size={16} className="inline mr-1" /> Images are compressed to
            save local space.
          </p>
          <label className="font-bold rounded-2xl px-6 py-3 transition-all flex items-center justify-center gap-2 outline-none cursor-pointer bg-accent text-accent-text hover:opacity-90 shadow-sm">
            <ImageIcon size={20} />
            Upload Local Images
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleUpload}
            />
          </label>
        </div>

        <div className="p-6 columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="relative group break-inside-avoid rounded-2xl overflow-hidden shadow-sm border border-theme"
            >
              <img
                src={photo.url}
                alt="Gallery"
                className="w-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  onClick={() =>
                    onUpdate(photos.filter((p) => p.id !== photo.id))
                  }
                  className="bg-white text-black p-3 rounded-full hover:bg-red-500 hover:text-white transition-colors cursor-pointer shadow-lg"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
          {photos.length === 0 && (
            <div className="col-span-full py-20 text-center text-muted flex flex-col items-center">
              <ImageIcon size={48} className="mb-4 opacity-20" />
              No photos uploaded yet. Click above to add from your device!
            </div>
          )}
        </div>
      </BentoCard>
    </div>
  );
};

const SmartTaskTracker = ({ title, data = [], onUpdate }) => {
  const [newText, setNewText] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (newText.trim()) {
      onUpdate([
        {
          id: Date.now().toString() + Math.random(),
          text: newText,
          done: false,
        },
        ...data,
      ]);
      setNewText('');
    }
  };

  const progress = data.length
    ? Math.round((data.filter((t) => t.done).length / data.length) * 100)
    : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-serif text-main">{title}</h1>
        </div>
        <div className="bg-card border border-theme px-4 py-2 rounded-full flex items-center gap-3 shadow-sm">
          <div className="w-24 bg-input rounded-full h-2 overflow-hidden">
            <div
              className="bg-accent h-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-sm font-bold text-main">{progress}%</span>
        </div>
      </div>

      <BentoCard noPadding>
        <form
          onSubmit={handleAdd}
          className="p-4 md:p-6 border-b border-theme flex gap-4 bg-input/30"
        >
          <Input
            placeholder={`Add new item to ${title}...`}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
          />
          <Button type="submit">
            <Plus size={20} />
          </Button>
        </form>
        <div className="divide-theme max-h-[60vh] overflow-y-auto custom-scrollbar">
          {data.map((t) => (
            <div
              key={t.id}
              className="flex items-center px-6 py-4 bg-transparent hover-bg-input transition-colors group cursor-pointer border-b border-theme last:border-b-0"
              onClick={() =>
                onUpdate(
                  data.map((i) => (i.id === t.id ? { ...i, done: !i.done } : i))
                )
              }
            >
              <div
                className={`mr-4 transition-colors ${
                  t.done
                    ? 'text-accent'
                    : 'text-muted opacity-50 group-hover:opacity-100'
                }`}
              >
                {t.done ? <CheckCircle size={24} /> : <Circle size={24} />}
              </div>
              <p
                className={`flex-1 text-lg font-medium transition-all ${
                  t.done ? 'line-through text-muted opacity-70' : 'text-main'
                }`}
              >
                {t.text}
              </p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdate(data.filter((i) => i.id !== t.id));
                }}
                className="text-muted hover-text-accent opacity-0 group-hover:opacity-100 p-2 transition-opacity"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
          {data.length === 0 && (
            <div className="p-12 text-center text-muted font-medium">
              List is empty. Add an item above!
            </div>
          )}
        </div>
      </BentoCard>
    </div>
  );
};

const SmartPeopleTracker = ({ title, data = [], onUpdate }) => {
  const [newPerson, setNewPerson] = useState({
    name: '',
    role: '',
    status: 'Pending',
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (newPerson.name) {
      onUpdate([
        { id: Date.now().toString() + Math.random(), ...newPerson },
        ...data,
      ]);
      setNewPerson({ name: '', role: '', status: 'Pending' });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-serif text-main">{title}</h1>
      </div>

      <BentoCard noPadding>
        <form
          onSubmit={handleAdd}
          className="p-4 md:p-6 border-b border-theme flex flex-col md:flex-row gap-4 bg-input/30"
        >
          <Input
            placeholder="Name(s)"
            value={newPerson.name}
            onChange={(e) =>
              setNewPerson({ ...newPerson, name: e.target.value })
            }
            className="flex-[2]"
          />
          <Input
            placeholder="Role / Table / Group"
            value={newPerson.role}
            onChange={(e) =>
              setNewPerson({ ...newPerson, role: e.target.value })
            }
            className="flex-1"
          />
          <Select
            value={newPerson.status}
            onChange={(e) =>
              setNewPerson({ ...newPerson, status: e.target.value })
            }
            className="flex-1"
          >
            <option value="Pending">Pending / Unsent</option>
            <option value="Confirmed">Confirmed / RSVP Yes</option>
            <option value="Declined">Declined / RSVP No</option>
          </Select>
          <Button type="submit">
            <Plus size={20} />
          </Button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-theme text-muted text-xs uppercase tracking-widest bg-card">
                <th className="p-4 md:p-6 font-semibold">Name</th>
                <th className="p-4 md:p-6 font-semibold">Role/Group</th>
                <th className="p-4 md:p-6 font-semibold">Status</th>
                <th className="p-4 md:p-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-theme">
              {data.map((person) => (
                <tr
                  key={person.id}
                  className="hover-bg-input transition-colors group border-b border-theme last:border-b-0"
                >
                  <td className="p-4 md:p-6 font-bold text-main">
                    {person.name}
                  </td>
                  <td className="p-4 md:p-6 text-muted font-medium">
                    {person.role || '-'}
                  </td>
                  <td className="p-4 md:p-6">
                    <Select
                      value={person.status}
                      onChange={(e) =>
                        onUpdate(
                          data.map((p) =>
                            p.id === person.id
                              ? { ...p, status: e.target.value }
                              : p
                          )
                        )
                      }
                      className={`text-sm py-2 px-3 w-auto font-bold border-none shadow-sm ${
                        person.status === 'Confirmed'
                          ? 'bg-green-100 text-green-800'
                          : person.status === 'Declined'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-input text-main'
                      }`}
                      style={{
                        color:
                          person.status === 'Pending' ? 'var(--text-main)' : '',
                      }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Declined">Declined</option>
                    </Select>
                  </td>
                  <td className="p-4 md:p-6 text-right">
                    <button
                      onClick={() =>
                        onUpdate(data.filter((p) => p.id !== person.id))
                      }
                      className="text-muted hover-text-accent opacity-0 group-hover:opacity-100 transition-opacity p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="p-12 text-center text-muted font-medium border-none"
                  >
                    List is empty.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </BentoCard>
    </div>
  );
};

const SmartItemTracker = ({ title, data = [], onUpdate, currency }) => {
  const [newItem, setNewItem] = useState({
    name: '',
    estCost: '',
    status: 'Idea',
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (newItem.name) {
      const cost = newItem.estCost === '' ? '' : Number(newItem.estCost);
      onUpdate([
        {
          id: Date.now().toString() + Math.random(),
          ...newItem,
          estCost: cost,
        },
        ...data,
      ]);
      setNewItem({ name: '', estCost: '', status: 'Idea' });
    }
  };

  const totalCost = data.reduce(
    (sum, item) => sum + (Number(item.estCost) || 0),
    0
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-serif text-main">{title}</h1>
        </div>
        <div className="bg-accent text-accent-text px-6 py-3 rounded-2xl shadow-sm text-right border border-transparent">
          <p className="text-xs opacity-80 uppercase tracking-widest mb-1 font-bold">
            Total Est. Value
          </p>
          <p className="text-2xl font-bold">
            {currency}
            {totalCost.toLocaleString()}
          </p>
        </div>
      </div>

      <BentoCard noPadding>
        <form
          onSubmit={handleAdd}
          className="p-4 md:p-6 border-b border-theme flex flex-col md:flex-row gap-4 bg-input/30"
        >
          <Input
            placeholder="Item / Vendor Name"
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            className="flex-[2]"
          />
          <div className="flex items-center flex-1 relative">
            <span className="absolute left-4 text-muted font-bold">
              {currency}
            </span>
            <Input
              type="number"
              step="0.01"
              placeholder="Est. Cost"
              value={newItem.estCost}
              onChange={(e) =>
                setNewItem({ ...newItem, estCost: e.target.value })
              }
              className="pl-8 font-mono"
            />
          </div>
          <Select
            value={newItem.status}
            onChange={(e) => setNewItem({ ...newItem, status: e.target.value })}
            className="flex-1 font-bold"
          >
            <option value="Idea">Idea</option>
            <option value="Sourcing">Sourcing / Touring</option>
            <option value="Secured">Secured / Booked</option>
          </Select>
          <Button type="submit">
            <Plus size={20} />
          </Button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
          {data.map((item) => (
            <div
              key={item.id}
              className="border border-theme rounded-2xl p-5 flex flex-col gap-3 relative group bg-card hover-border-accent transition-colors shadow-sm"
            >
              <button
                onClick={() => onUpdate(data.filter((i) => i.id !== item.id))}
                className="absolute top-4 right-4 text-muted hover-text-accent opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={18} />
              </button>
              <h3 className="font-bold text-main text-lg pr-8 truncate">
                {item.name}
              </h3>
              <div className="flex justify-between items-center mt-auto pt-4 border-t border-theme">
                <span className="font-mono text-muted font-bold bg-input px-2 py-1 rounded-md">
                  {currency}
                  {(Number(item.estCost) || 0).toLocaleString()}
                </span>
                <span
                  className={`text-xs px-3 py-1.5 rounded-full font-bold border border-theme ${
                    item.status === 'Secured'
                      ? 'bg-accent text-accent-text'
                      : 'bg-input text-main'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            </div>
          ))}
          {data.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted font-medium">
              No items added yet.
            </div>
          )}
        </div>
      </BentoCard>
    </div>
  );
};

const SmartItineraryView = ({ title, data = [], onUpdate }) => {
  const [newItem, setNewItem] = useState({ time: '12:00', activity: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (newItem.activity) {
      const updated = [
        ...data,
        { id: Date.now().toString() + Math.random(), ...newItem },
      ];
      updated.sort((a, b) => a.time.localeCompare(b.time));
      onUpdate(updated);
      setNewItem({ time: '12:00', activity: '' });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-serif text-main">{title}</h1>
        <p className="text-muted font-medium mt-2">
          Chronological timeline builder.
        </p>
      </div>

      <BentoCard noPadding>
        <form
          onSubmit={handleAdd}
          className="p-4 md:p-6 border-b border-theme flex flex-col md:flex-row gap-4 bg-input/30"
        >
          <Input
            type="time"
            required
            value={newItem.time}
            onChange={(e) => setNewItem({ ...newItem, time: e.target.value })}
            className="md:w-48 font-mono font-bold"
          />
          <Input
            placeholder="Activity (e.g. Ceremony begins)"
            required
            value={newItem.activity}
            onChange={(e) =>
              setNewItem({ ...newItem, activity: e.target.value })
            }
            className="flex-1 font-bold"
          />
          <Button type="submit">Add Event</Button>
        </form>

        <div className="p-6 md:p-8 relative">
          <div
            className="absolute left-[3.25rem] md:left-[4.25rem] top-0 bottom-0 w-[2px] bg-theme z-0"
            style={{ backgroundColor: 'var(--border)' }}
          ></div>
          <div className="space-y-6 relative z-10">
            {data.map((item) => (
              <div key={item.id} className="flex items-start group">
                <div className="bg-accent text-accent-text text-sm font-bold px-3 py-1.5 rounded-full mt-1 w-20 md:w-24 text-center shadow-sm relative z-10 mr-4 md:mr-6 flex-shrink-0 border border-transparent font-mono">
                  {item.time}
                </div>
                <div className="flex-1 bg-card border border-theme p-4 md:p-5 rounded-2xl shadow-sm flex justify-between items-center hover-border-accent transition-colors">
                  <p className="font-bold text-main text-lg">{item.activity}</p>
                  <button
                    onClick={() =>
                      onUpdate(data.filter((i) => i.id !== item.id))
                    }
                    className="text-muted hover-text-accent opacity-0 group-hover:opacity-100 transition-opacity p-2"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
            {data.length === 0 && (
              <div className="py-12 text-center text-muted font-medium">
                Timeline is empty.
              </div>
            )}
          </div>
        </div>
      </BentoCard>
    </div>
  );
};

const SmartCalendarView = ({ events = [], onUpdate }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [newEvent, setNewEvent] = useState({ date: '', title: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (newEvent.date && newEvent.title) {
      onUpdate([
        ...events,
        { id: Date.now().toString() + Math.random(), ...newEvent },
      ]);
      setNewEvent({ date: '', title: '' });
    }
  };

  const handleDayClick = (day) => {
    const dateStr = `${currentDate.getFullYear()}-${String(
      currentDate.getMonth() + 1
    ).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setNewEvent({ date: dateStr, title: '' });
    setTimeout(() => document.getElementById('event-title-input')?.focus(), 10);
  };

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate();
  const firstDay = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-serif text-main">
          Smart Calendar
        </h1>
      </div>

      <BentoCard noPadding>
        <form
          onSubmit={handleAdd}
          className="p-4 md:p-6 border-b border-theme flex flex-col md:flex-row gap-4 bg-input/30"
        >
          <Input
            type="date"
            required
            value={newEvent.date}
            onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
            className="md:w-auto font-mono font-bold"
          />
          <Input
            id="event-title-input"
            placeholder="Event Title (e.g. Dress Fitting)"
            required
            value={newEvent.title}
            onChange={(e) =>
              setNewEvent({ ...newEvent, title: e.target.value })
            }
            className="flex-1 font-bold"
          />
          <Button type="submit">Add to Calendar</Button>
        </form>

        <div className="p-4 md:p-6">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <div className="flex gap-2 w-full md:w-auto">
              <Select
                value={currentDate.getMonth()}
                onChange={(e) =>
                  setCurrentDate(
                    new Date(
                      currentDate.getFullYear(),
                      parseInt(e.target.value),
                      1
                    )
                  )
                }
                className="w-full md:w-40 font-bold bg-input"
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <option key={i} value={i}>
                    {new Date(2000, i, 1).toLocaleString('default', {
                      month: 'long',
                    })}
                  </option>
                ))}
              </Select>
              <Select
                value={currentDate.getFullYear()}
                onChange={(e) =>
                  setCurrentDate(
                    new Date(
                      parseInt(e.target.value),
                      currentDate.getMonth(),
                      1
                    )
                  )
                }
                className="w-full md:w-32 font-bold font-mono bg-input"
              >
                {Array.from({ length: 10 }).map((_, i) => {
                  const yr = new Date().getFullYear() - 2 + i;
                  return (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  );
                })}
              </Select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() =>
                  setCurrentDate(
                    new Date(
                      currentDate.getFullYear(),
                      currentDate.getMonth() - 1,
                      1
                    )
                  )
                }
                className="p-3 border border-theme rounded-2xl text-main hover-bg-input bg-card shadow-sm"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={() =>
                  setCurrentDate(
                    new Date(
                      currentDate.getFullYear(),
                      currentDate.getMonth() + 1,
                      1
                    )
                  )
                }
                className="p-3 border border-theme rounded-2xl text-main hover-bg-input bg-card shadow-sm"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 md:gap-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div
                key={d}
                className="text-center text-xs font-bold uppercase tracking-widest text-muted mb-2"
              >
                {d}
              </div>
            ))}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="h-20 md:h-28 bg-input opacity-30 rounded-xl"
              ></div>
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${currentDate.getFullYear()}-${String(
                currentDate.getMonth() + 1
              ).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = events.filter((e) => e.date === dateStr);
              return (
                <div
                  key={day}
                  onClick={() => handleDayClick(day)}
                  className="h-20 md:h-28 border border-theme rounded-xl p-1 md:p-2 bg-card flex flex-col hover-border-accent transition-colors overflow-hidden group shadow-sm cursor-pointer"
                >
                  <span className="text-xs md:text-sm font-bold text-muted group-hover-text-main transition-colors">
                    {day}
                  </span>
                  <div className="flex-1 overflow-y-auto mt-1 space-y-1 custom-scrollbar">
                    {dayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="text-[10px] md:text-xs bg-accent text-accent-text px-1.5 py-1 rounded font-bold truncate group/event relative border border-transparent shadow-sm"
                      >
                        {ev.title}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdate(events.filter((x) => x.id !== ev.id));
                          }}
                          className="absolute right-0 top-0 bottom-0 bg-red-500 text-white px-1 opacity-0 group-hover/event:opacity-100 rounded-r"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </BentoCard>
    </div>
  );
};

const BudgetView = ({
  currency,
  budgetItems,
  setBudgetItems,
  availableCash,
  setAvailableCash,
}) => {
  const [newItem, setNewItem] = useState({ name: '', est: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (newItem.name && newItem.est) {
      setBudgetItems([
        ...budgetItems,
        {
          id: Date.now().toString() + Math.random(),
          name: newItem.name,
          est: Number(newItem.est) || 0,
          act: '',
        },
      ]);
      setNewItem({ name: '', est: '' });
    }
  };

  const totalEst = budgetItems.reduce((s, i) => s + (Number(i.est) || 0), 0);
  const totalAct = budgetItems.reduce((s, i) => s + (Number(i.act) || 0), 0);
  const diff = Number(availableCash || 0) - totalAct;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h1 className="text-4xl md:text-5xl font-serif text-main mb-8">
        Budget Planner
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <BentoCard className="bg-accent" style={{ border: 'none' }}>
          <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-2 text-accent-text">
            Total Available Cash
          </p>
          <div className="flex items-center text-4xl md:text-5xl font-serif text-accent-text">
            {currency}
            <input
              type="text"
              value={availableCash || ''}
              onChange={(e) =>
                setAvailableCash(e.target.value.replace(/[^0-9.]/g, ''))
              }
              className="bg-transparent border-none outline-none w-full ml-1 font-serif p-0 text-accent-text placeholder-accent-text/50"
              placeholder="0"
            />
          </div>
        </BentoCard>
        <BentoCard>
          <p className="text-muted text-xs font-bold uppercase tracking-widest mb-2">
            Estimated Costs
          </p>
          <p className="text-4xl font-serif text-main truncate">
            {currency}
            {totalEst.toLocaleString()}
          </p>
        </BentoCard>
        <BentoCard
          style={{ borderColor: diff >= 0 ? '#22c55e' : '#ef4444' }}
          className="border-2 shadow-sm"
        >
          <p className="text-muted text-xs font-bold uppercase tracking-widest mb-2">
            {diff >= 0 ? 'Remaining Funds' : 'Over Budget'}
          </p>
          <p
            className={`text-4xl font-serif truncate`}
            style={{ color: diff >= 0 ? '#16a34a' : '#ef4444' }}
          >
            {currency}
            {Math.abs(diff).toLocaleString()}
          </p>
        </BentoCard>
      </div>

      <BentoCard noPadding className="overflow-hidden">
        <form
          onSubmit={handleAdd}
          className="p-4 md:p-6 border-b border-theme flex flex-col sm:flex-row gap-4 bg-input/30"
        >
          <Input
            placeholder="Expense Name (e.g. Venue)"
            required
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            className="flex-[2] font-bold"
          />
          <div className="flex items-center flex-1 relative">
            <span className="absolute left-4 text-muted font-bold">
              {currency}
            </span>
            <Input
              type="number"
              step="0.01"
              placeholder="Est. Cost"
              required
              value={newItem.est}
              onChange={(e) => setNewItem({ ...newItem, est: e.target.value })}
              className="pl-8 font-mono font-bold"
            />
          </div>
          <Button type="submit">Add</Button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-theme text-muted text-xs uppercase tracking-widest bg-card">
                <th className="p-4 md:p-6 font-semibold">Item</th>
                <th className="p-4 md:p-6 font-semibold">Estimated</th>
                <th className="p-4 md:p-6 font-semibold">Actual Cost</th>
                <th className="p-4 md:p-6"></th>
              </tr>
            </thead>
            <tbody className="divide-theme">
              {budgetItems.map((item) => (
                <tr
                  key={item.id}
                  className="hover-bg-input transition-colors group border-b border-theme last:border-b-0"
                >
                  <td className="p-4 md:p-6 font-bold text-main">
                    {item.name}
                  </td>
                  <td className="p-4 md:p-6 text-muted font-mono font-medium">
                    {currency}
                    {(Number(item.est) || 0).toLocaleString()}
                  </td>
                  <td className="p-4 md:p-6">
                    <div className="flex items-center gap-1 bg-input px-3 py-2 rounded-xl border border-theme focus-within-ring-accent transition-all shadow-inner">
                      <span className="text-muted font-mono font-bold">
                        {currency}
                      </span>
                      <input
                        type="text"
                        value={item.act || ''}
                        onChange={(e) =>
                          setBudgetItems(
                            budgetItems.map((i) =>
                              i.id === item.id
                                ? {
                                    ...i,
                                    act: e.target.value.replace(/[^0-9.]/g, ''),
                                  }
                                : i
                            )
                          )
                        }
                        className="w-full bg-transparent border-none outline-none font-mono font-bold text-main theme-forced-text"
                        placeholder="0.00"
                      />
                    </div>
                  </td>
                  <td className="p-4 md:p-6 text-right">
                    <button
                      onClick={() =>
                        setBudgetItems(
                          budgetItems.filter((i) => i.id !== item.id)
                        )
                      }
                      className="text-muted hover-text-accent p-2 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {budgetItems.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="p-12 text-center text-muted font-medium border-none"
                  >
                    No expenses added yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </BentoCard>
    </div>
  );
};

const MoodboardView = ({ title, photos = [], onUpdate }) => {
  const [newUrl, setNewUrl] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (newUrl) {
      onUpdate([
        { id: Date.now().toString() + Math.random(), url: newUrl },
        ...photos,
      ]);
      setNewUrl('');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-serif text-main">{title}</h1>
        <p className="text-muted font-medium mt-2">
          Paste internet image URLs to build your vision board.
        </p>
      </div>

      <BentoCard noPadding>
        <form
          onSubmit={handleAdd}
          className="p-4 md:p-6 border-b border-theme flex flex-col md:flex-row gap-4 bg-input/30"
        >
          <Input
            type="url"
            required
            placeholder="Paste Image URL (e.g., from Pinterest or Unsplash)"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            className="flex-1 font-medium"
          />
          <Button type="submit">Add Link</Button>
        </form>

        <div className="p-6 columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="relative group break-inside-avoid rounded-2xl overflow-hidden shadow-sm border border-theme"
            >
              <img
                src={photo.url}
                alt="Inspiration"
                className="w-full object-cover"
                onError={(e) => {
                  e.target.src =
                    'https://placehold.co/600x400/eee/999?text=Invalid+Image+URL';
                }}
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  onClick={() =>
                    onUpdate(photos.filter((p) => p.id !== photo.id))
                  }
                  className="bg-white text-black p-3 rounded-full hover:bg-red-500 hover:text-white transition-colors cursor-pointer shadow-lg"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
          {photos.length === 0 && (
            <div className="col-span-full py-20 text-center text-muted font-medium flex flex-col items-center">
              <Edit3 size={48} className="mb-4 opacity-20" />
              No URL photos yet. Paste a link above!
            </div>
          )}
        </div>
      </BentoCard>
    </div>
  );
};

const SmartEventPlannerView = ({ title, data, onUpdate, currency }) => {
  // Safe initialization & automatic migration from old array-based task lists
  const safeData = Array.isArray(data)
    ? { details: {}, budget: {}, tasks: data }
    : data || {};
  const details = safeData.details || { date: '', location: '', notes: '' };
  const budget = safeData.budget || { est: '', act: '' };
  const tasks = safeData.tasks || [];

  const updateDetails = (field, val) =>
    onUpdate({ ...safeData, details: { ...details, [field]: val } });
  const updateBudget = (field, val) =>
    onUpdate({ ...safeData, budget: { ...budget, [field]: val } });

  const [newTask, setNewTask] = useState('');
  const handleAddTask = (e) => {
    e.preventDefault();
    if (newTask.trim()) {
      onUpdate({
        ...safeData,
        tasks: [
          { id: Date.now().toString(), text: newTask, done: false },
          ...tasks,
        ],
      });
      setNewTask('');
    }
  };

  const estCost = Number(budget.est) || 0;
  const actCost = Number(budget.act) || 0;
  const diff = estCost - actCost;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-serif text-main">{title}</h1>
        <p className="text-muted font-medium mt-2">
          Dedicated smart dashboard for this event.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Details & Budget */}
        <div className="space-y-6">
          <BentoCard noPadding>
            <div className="p-4 md:p-6 border-b border-theme bg-input/30">
              <h3 className="font-bold text-main flex items-center gap-2">
                <MapPin size={18} /> Event Details
              </h3>
            </div>
            <div className="p-4 md:p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-muted uppercase tracking-widest block mb-2">
                  Date & Time
                </label>
                <Input
                  type="datetime-local"
                  value={details.date || ''}
                  onChange={(e) => updateDetails('date', e.target.value)}
                  className="font-mono font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted uppercase tracking-widest block mb-2">
                  Location
                </label>
                <Input
                  placeholder="Venue name or address"
                  value={details.location || ''}
                  onChange={(e) => updateDetails('location', e.target.value)}
                  className="font-bold"
                />
              </div>
            </div>
          </BentoCard>

          <BentoCard noPadding>
            <div className="p-4 md:p-6 border-b border-theme bg-input/30">
              <h3 className="font-bold text-main flex items-center gap-2">
                <DollarSign size={18} /> Event Mini-Budget
              </h3>
            </div>
            <div className="p-4 md:p-6 space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs font-bold text-muted uppercase tracking-widest block mb-2">
                    Estimated
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-bold">
                      {currency}
                    </span>
                    <Input
                      type="number"
                      step="0.01"
                      className="pl-8 font-mono font-bold"
                      placeholder="0.00"
                      value={budget.est || ''}
                      onChange={(e) => updateBudget('est', e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="text-xs font-bold text-muted uppercase tracking-widest block mb-2">
                    Actual
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-bold">
                      {currency}
                    </span>
                    <Input
                      type="number"
                      step="0.01"
                      className="pl-8 font-mono font-bold"
                      placeholder="0.00"
                      value={budget.act || ''}
                      onChange={(e) => updateBudget('act', e.target.value)}
                    />
                  </div>
                </div>
              </div>
              {estCost > 0 && (
                <div
                  className={`p-4 rounded-2xl border font-bold flex justify-between shadow-sm transition-colors ${
                    diff >= 0
                      ? 'bg-green-500/10 border-green-500/20 text-green-700'
                      : 'bg-red-500/10 border-red-500/20 text-red-700'
                  }`}
                >
                  <span>{diff >= 0 ? 'Under Budget' : 'Over Budget'}</span>
                  <span>
                    {diff >= 0 ? '+' : '-'}
                    {currency}
                    {Math.abs(diff).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </BentoCard>
        </div>

        {/* Right Column: Tasks & Notes */}
        <div className="space-y-6">
          <BentoCard noPadding className="flex flex-col h-full max-h-[600px]">
            <div className="p-4 md:p-6 border-b border-theme bg-input/30 flex justify-between items-center">
              <h3 className="font-bold text-main flex items-center gap-2">
                <CheckSquare size={18} /> Specific Tasks
              </h3>
              <span className="text-xs font-bold bg-accent text-accent-text px-3 py-1 rounded-full shadow-sm border border-transparent">
                {tasks.filter((t) => t.done).length} / {tasks.length}
              </span>
            </div>
            <form
              onSubmit={handleAddTask}
              className="p-4 border-b border-theme flex gap-2"
            >
              <Input
                placeholder="Add event task..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                className="py-2 flex-1"
              />
              <Button type="submit" className="py-2 px-4 shadow-sm">
                <Plus size={18} />
              </Button>
            </form>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2 min-h-[200px]">
              {tasks.map((t) => (
                <div
                  key={t.id}
                  onClick={() =>
                    onUpdate({
                      ...safeData,
                      tasks: tasks.map((i) =>
                        i.id === t.id ? { ...i, done: !i.done } : i
                      ),
                    })
                  }
                  className="flex items-center px-4 py-3 hover-bg-input cursor-pointer rounded-2xl group transition-colors"
                >
                  <div
                    className={`mr-4 transition-colors ${
                      t.done
                        ? 'text-accent'
                        : 'text-muted opacity-50 group-hover:opacity-100'
                    }`}
                  >
                    {t.done ? <CheckCircle size={22} /> : <Circle size={22} />}
                  </div>
                  <p
                    className={`flex-1 font-medium transition-all ${
                      t.done
                        ? 'line-through text-muted opacity-70'
                        : 'text-main'
                    }`}
                  >
                    {t.text}
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdate({
                        ...safeData,
                        tasks: tasks.filter((i) => i.id !== t.id),
                      });
                    }}
                    className="text-muted hover-text-accent opacity-0 group-hover:opacity-100 p-2 transition-opacity"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {tasks.length === 0 && (
                <div className="p-12 text-center text-muted font-medium">
                  No tasks added yet.
                </div>
              )}
            </div>
          </BentoCard>
        </div>
      </div>

      <BentoCard noPadding>
        <div className="p-4 md:p-6 border-b border-theme bg-input/30">
          <h3 className="font-bold text-main flex items-center gap-2">
            <Info size={18} /> Event Notes
          </h3>
        </div>
        <textarea
          className="w-full min-h-[150px] p-6 bg-transparent border-none outline-none resize-y text-main theme-forced-text placeholder:text-muted/50 font-medium font-sans"
          placeholder="Jot down vendor names, specific contact info, or ideas for this event here..."
          value={details.notes || ''}
          onChange={(e) => updateDetails('notes', e.target.value)}
        />
      </BentoCard>
    </div>
  );
};

const SetupView = ({ config, setConfig, onExport, onImport }) => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <h1 className="text-4xl md:text-5xl font-serif text-main mb-2">
        Setup & Themes
      </h1>
      <p className="text-muted mb-8 font-medium">
        Personalize your planner and securely backup your data.
      </p>

      <BentoCard>
        <h3 className="text-xl font-bold text-main mb-6 flex items-center gap-2">
          <Edit3 size={20} /> Select Your Aesthetic
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              onClick={() => setConfig({ ...config, theme: theme.id })}
              className={`relative p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 overflow-hidden cursor-pointer
                ${
                  config.theme === theme.id
                    ? 'scale-[1.05] shadow-lg border-accent z-10'
                    : 'border-theme hover:border-theme shadow-sm opacity-80 hover:opacity-100'
                }
              `}
              style={{
                background: theme.bg,
                borderColor:
                  config.theme === theme.id ? theme.accent : theme.border,
              }}
            >
              <div
                className="w-10 h-10 rounded-full shadow-sm flex items-center justify-center text-xl border border-transparent"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.accentText,
                }}
              >
                <Star size={16} />
              </div>
              <span
                className="text-xs font-bold text-center"
                style={{ color: theme.text }}
              >
                {theme.name}
              </span>
            </button>
          ))}
        </div>
      </BentoCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <BentoCard>
          <h3 className="text-xl font-bold text-main mb-6 flex items-center gap-2">
            <Settings size={20} /> Details
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                Partner 1
              </label>
              <Input
                value={config.partner1 || ''}
                onChange={(e) =>
                  setConfig({ ...config, partner1: e.target.value })
                }
                placeholder="Name"
                className="font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                Partner 2
              </label>
              <Input
                value={config.partner2 || ''}
                onChange={(e) =>
                  setConfig({ ...config, partner2: e.target.value })
                }
                placeholder="Name"
                className="font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                Currency
              </label>
              <Select
                value={config.currency || '$'}
                onChange={(e) =>
                  setConfig({ ...config, currency: e.target.value })
                }
                className="font-bold"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.symbol}>
                    {c.code} ({c.symbol}) - {c.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </BentoCard>

        <BentoCard className="bg-accent" style={{ border: 'none' }}>
          <h3 className="text-xl font-bold mb-2 flex items-center gap-2 text-accent-text">
            <Upload size={20} /> Offline Sync & Backup
          </h3>
          <p className="text-sm mb-6 leading-relaxed opacity-90 text-accent-text font-medium">
            This planner saves entirely offline to your browser securely.
            <br />
            <br />
            To use this on your phone, click <strong>Export Backup</strong>,
            email the file to your phone, and <strong>Import</strong> it here.
          </p>
          <div className="space-y-3 mt-auto">
            <button
              className="w-full font-bold rounded-2xl px-6 py-3 transition-all flex items-center justify-center gap-2 cursor-pointer text-accent-text bg-black/10 hover:bg-black/20 border border-transparent shadow-sm"
              onClick={onExport}
            >
              <Download size={18} /> Export Backup (.json)
            </button>
            <label className="w-full font-bold rounded-2xl px-6 py-3 transition-all flex items-center justify-center gap-2 bg-main text-main hover:opacity-90 shadow-md cursor-pointer border border-theme">
              <Upload size={18} /> Import Backup
              <input
                type="file"
                className="hidden"
                accept=".json"
                onChange={onImport}
              />
            </label>
          </div>
        </BentoCard>
      </div>
    </div>
  );
};

const DashboardView = ({ stats, currency, navItems, setView }) => (
  <div className="space-y-6 animate-in fade-in duration-500">
    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
      <div>
        <p className="text-muted font-bold mb-1 tracking-widest uppercase text-xs">
          Overview
        </p>
        <h1 className="text-4xl md:text-5xl font-serif text-main tracking-tight">
          Your Wedding Space
        </h1>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 auto-rows-[minmax(160px,auto)]">
      {/* Progress */}
      <BentoCard className="md:col-span-2 row-span-1 justify-between border-none relative overflow-hidden bg-accent shadow-md">
        <div className="absolute -right-10 -top-10 opacity-10 text-accent-text">
          <List size={200} />
        </div>
        <div className="relative z-10 flex flex-col h-full justify-between">
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl shadow-sm text-accent-text border border-white/10">
              <List size={24} />
            </div>
            <span className="text-sm font-bold px-4 py-2 rounded-full shadow-sm bg-white/20 backdrop-blur-sm text-accent-text border border-white/10">
              {stats.progress}% Done
            </span>
          </div>
          <div>
            <h3 className="text-3xl md:text-4xl font-bold mb-3 text-accent-text tracking-tight">
              {stats.tasksCompleted} / {stats.totalTasks} Tasks
            </h3>
            <div className="w-full bg-black/10 rounded-full h-3 overflow-hidden shadow-inner">
              <div
                className="bg-accent-text h-full transition-all duration-1000 ease-out"
                style={{ width: `${stats.progress}%` }}
              />
            </div>
          </div>
        </div>
      </BentoCard>

      {/* Budget Snapshot */}
      <BentoCard className="md:col-span-2 lg:col-span-1 row-span-1 bg-card border border-theme shadow-sm">
        <div className="p-3 bg-input text-main rounded-2xl w-max mb-6">
          <DollarSign size={24} />
        </div>
        <p className="text-muted text-xs font-bold tracking-widest uppercase mb-1">
          Spent so far
        </p>
        <h3 className="text-3xl font-bold text-main truncate">
          {currency}
          {stats.budgetSpent.toLocaleString()}
        </h3>
        <p className="text-xs text-muted mt-4 border-t border-theme pt-4 font-bold">
          Out of {currency}
          {stats.totalBudget.toLocaleString()} est.
        </p>
      </BentoCard>

      {/* Guests */}
      <BentoCard className="md:col-span-1 lg:col-span-1 row-span-1 border border-theme shadow-sm">
        <div className="flex justify-between items-start mb-6">
          <div className="p-3 bg-input text-main rounded-2xl w-max">
            <Users size={24} />
          </div>
        </div>
        <div className="mt-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-muted mb-1">
            Total Guests
          </p>
          <h3 className="text-4xl font-serif text-main">{stats.guestsCount}</h3>
        </div>
      </BentoCard>

      {/* Quick Links */}
      <BentoCard
        className="md:col-span-3 lg:col-span-4 row-span-1 bg-transparent border-none"
        noPadding
      >
        <h3 className="text-lg font-bold text-main mb-4 px-2">
          Quick Navigation
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {navItems
            .filter((i) => !['dashboard', 'setup', 'guide'].includes(i.id))
            .slice(0, 12)
            .map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className="p-4 rounded-2xl bg-card border border-theme flex flex-col items-center justify-center gap-2 text-main hover-border-accent hover:shadow-md transition-all group cursor-pointer shadow-sm"
                >
                  <Icon
                    size={24}
                    className="text-muted group-hover-text-accent transition-colors"
                  />
                  <span className="text-xs font-bold text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
        </div>
      </BentoCard>
    </div>
  </div>
);

export default function App() {
  const [currentView, setCurrentView] = useState('guide');
  const [isMobileMenu, setIsMobileMenu] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Safe Data Initialization using the robust useLocalStorage
  const [config, setConfig] = useLocalStorage('wp-config-v12', {
    currency: '$',
    partner1: '',
    partner2: '',
    theme: 'clean-girl',
  });
  const [availableCash, setAvailableCash] = useLocalStorage(
    'wp-cash-v12',
    '30000'
  );
  const [budgetItems, setBudgetItems] = useLocalStorage('wp-budget-v12', [
    { id: 'b1', name: 'Venue & Catering', est: 15000, act: '14500' },
    { id: 'b2', name: 'Photography', est: 3000, act: '' },
  ]);
  const [smartData, setSmartData] = useLocalStorage('wp-smartdata-v12', {
    checklist: [
      { id: 't1', text: 'Set a budget', done: true },
      { id: 't2', text: 'Draft guest list', done: false },
    ],
    itinerary: [
      { id: 'i1', time: '14:00', activity: 'First Look Photos' },
      { id: 'i2', time: '16:00', activity: 'Ceremony Begins' },
    ],
  });
  const [galleryPhotos, setGalleryPhotos] = useLocalStorage(
    'wp-gallery-v12',
    []
  );

  const getTrackerData = (id) => smartData[id] || [];
  const setTrackerData = (id, data) =>
    setSmartData({ ...smartData, [id]: data });

  const handleExport = () => {
    const backup = {
      config,
      availableCash,
      budgetItems,
      smartData,
      galleryPhotos,
    };
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(backup));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = 'everafter_backup.json';
    a.click();
    showToast('Backup exported successfully!');
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const imported = JSON.parse(evt.target.result);
        if (imported.config) setConfig(imported.config);
        if (imported.availableCash !== undefined)
          setAvailableCash(imported.availableCash);
        if (imported.budgetItems) setBudgetItems(imported.budgetItems);
        if (imported.smartData) setSmartData(imported.smartData);
        if (imported.galleryPhotos) setGalleryPhotos(imported.galleryPhotos);
        showToast('Backup imported successfully!');
      } catch (err) {
        showToast('Error: Invalid backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const activeTheme = THEMES.find((t) => t.id === config.theme) || THEMES[0];

  // Directly bind custom CSS variables for absolute control and contrast enforcement
  const themeStyles = {
    '--bg-main': activeTheme.bg,
    '--card-bg': activeTheme.card,
    '--text-main': activeTheme.text,
    '--text-muted': activeTheme.textMuted,
    '--accent': activeTheme.accent,
    '--accent-text': activeTheme.accentText,
    '--border': activeTheme.border,
    '--radius': activeTheme.radius,
    '--input-bg': activeTheme.inputBg,
    backgroundColor: 'var(--bg-main)',
    color: 'var(--text-main)',
  };

  const renderContent = () => {
    const activeNav = FLAT_NAV.find((i) => i.id === currentView) || FLAT_NAV[0];

    switch (activeNav.type) {
      case 'guide':
        return <GuideView />;
      case 'dashboard':
        return (
          <DashboardView
            navItems={FLAT_NAV}
            setView={setCurrentView}
            currency={config.currency || '$'}
            stats={{
              tasksCompleted: getTrackerData('checklist').filter((t) => t.done)
                .length,
              totalTasks: getTrackerData('checklist').length,
              progress: getTrackerData('checklist').length
                ? Math.round(
                    (getTrackerData('checklist').filter((t) => t.done).length /
                      getTrackerData('checklist').length) *
                      100
                  )
                : 0,
              budgetSpent: budgetItems.reduce(
                (s, i) => s + (Number(i.act) || 0),
                0
              ),
              totalBudget: budgetItems.reduce(
                (s, i) => s + (Number(i.est) || 0),
                0
              ),
              guestsCount: getTrackerData('guests').length,
            }}
          />
        );
      case 'setup':
        return (
          <SetupView
            config={config}
            setConfig={setConfig}
            onExport={handleExport}
            onImport={handleImport}
          />
        );
      case 'budget':
        return (
          <BudgetView
            currency={config.currency || '$'}
            budgetItems={budgetItems}
            setBudgetItems={setBudgetItems}
            availableCash={availableCash}
            setAvailableCash={setAvailableCash}
          />
        );
      case 'event-planner':
        return (
          <SmartEventPlannerView
            title={activeNav.label}
            data={getTrackerData(activeNav.id)}
            onUpdate={(d) => setTrackerData(activeNav.id, d)}
            currency={config.currency || '$'}
          />
        );
      case 'tasks':
        return (
          <SmartTaskTracker
            title={activeNav.label}
            data={getTrackerData(activeNav.id)}
            onUpdate={(d) => setTrackerData(activeNav.id, d)}
          />
        );
      case 'itinerary':
        return (
          <SmartItineraryView
            title={activeNav.label}
            data={getTrackerData(activeNav.id)}
            onUpdate={(d) => setTrackerData(activeNav.id, d)}
          />
        );
      case 'calendar':
        return (
          <SmartCalendarView
            events={getTrackerData('calendar')}
            onUpdate={(d) => setTrackerData('calendar', d)}
          />
        );
      case 'people':
        return (
          <SmartPeopleTracker
            title={activeNav.label}
            data={getTrackerData(activeNav.id)}
            onUpdate={(d) => setTrackerData(activeNav.id, d)}
          />
        );
      case 'items':
      case 'vendors':
        return (
          <SmartItemTracker
            title={activeNav.label}
            currency={config.currency || '$'}
            data={getTrackerData(activeNav.id)}
            onUpdate={(d) => setTrackerData(activeNav.id, d)}
          />
        );
      case 'moodboard':
        return (
          <MoodboardView
            title={activeNav.label}
            photos={getTrackerData('moodboard')}
            onUpdate={(d) => setTrackerData('moodboard', d)}
          />
        );
      case 'gallery':
        return (
          <GalleryView photos={galleryPhotos} onUpdate={setGalleryPhotos} />
        );
      default:
        return (
          <div className="p-12 text-center text-muted font-bold">
            Select an option from the menu.
          </div>
        );
    }
  };

  return (
    <div
      className="min-h-screen font-sans flex flex-col md:flex-row transition-colors duration-500 overflow-hidden"
      style={themeStyles}
    >
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-main text-main px-6 py-3 rounded-full shadow-2xl border border-theme font-bold animate-in slide-in-from-top-4 fade-in duration-300">
          {toastMsg}
        </div>
      )}

      {/* This embedded style block guarantees visual stability. 
        It forces the browser to use EXACTLY the theme variables, overriding any Tailwind compilation bugs.
      */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap');
        body { margin: 0; font-family: 'Inter', sans-serif; }
        .font-serif { font-family: 'Playfair Display', serif; }
        
        /* Strict Class Mappings to ensure 100% visibility */
        .text-main { color: var(--text-main) !important; }
        .text-muted { color: var(--text-muted) !important; }
        .text-accent { color: var(--accent) !important; }
        .text-accent-text { color: var(--accent-text) !important; }
        
        .bg-main { background-color: var(--bg-main) !important; }
        .bg-card { background-color: var(--card-bg) !important; }
        .bg-input { background-color: var(--input-bg) !important; }
        .bg-accent { background-color: var(--accent) !important; color: var(--accent-text) !important; }
        
        .border-theme { border-color: var(--border) !important; }
        
        /* Interaction Classes */
        .hover-border-accent:hover { border-color: var(--accent) !important; }
        .hover-text-main:hover { color: var(--text-main) !important; }
        .hover-text-accent:hover { color: var(--accent) !important; }
        .hover-bg-input:hover { background-color: var(--input-bg) !important; }
        
        .focus-ring-accent:focus { box-shadow: 0 0 0 2px var(--accent) !important; border-color: transparent !important; }
        .focus-within-ring-accent:focus-within { box-shadow: 0 0 0 2px var(--accent) !important; border-color: transparent !important; }
        
        .group-hover-text-accent:hover { color: var(--accent) !important; }
        .group-hover-border-accent:hover { border-color: var(--accent) !important; }

        /* Specific Components */
        .theme-card { background-color: var(--card-bg); border-radius: var(--radius); border: 1px solid var(--border); }
        .theme-input { background-color: var(--input-bg) !important; color: var(--text-main) !important; border: 1px solid var(--border) !important; }
        .theme-input::placeholder { color: var(--text-muted) !important; opacity: 0.7 !important; }
        
        /* Force text colors in tricky inputs */
        .theme-forced-text { color: var(--text-main) !important; }
        .theme-forced-text::placeholder { color: var(--text-muted) !important; opacity: 0.5 !important; }
        
        input[type="number"]::-webkit-inner-spin-button, input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: var(--border); border-radius: 20px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: var(--text-muted); }
      `}</style>

      {/* Mobile Top Nav */}
      <div className="md:hidden sticky top-0 z-50 p-4 border-b border-theme backdrop-blur-xl bg-main/90 flex justify-between items-center shadow-sm">
        <h1 className="font-serif text-2xl font-bold text-main tracking-tight">
          {config.partner1
            ? `${config.partner1.charAt(0)} & ${
                config.partner2 ? config.partner2.charAt(0) : '?'
              }`
            : 'EverAfter'}
        </h1>
        <button
          onClick={() => setIsMobileMenu(!isMobileMenu)}
          className="p-2 text-main bg-card border border-theme rounded-full shadow-sm cursor-pointer"
        >
          {isMobileMenu ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Floating Modern Sidebar */}
      <aside
        className={`
        ${isMobileMenu ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
        fixed md:sticky top-0 left-0 h-screen w-72 p-4 md:p-6 z-40 transition-transform duration-500
        bg-main/95 md:bg-transparent backdrop-blur-xl md:backdrop-blur-none border-r md:border-none border-theme
      `}
      >
        <div className="h-full flex flex-col theme-card p-0 overflow-hidden shadow-lg md:shadow-none bg-card md:bg-transparent border-none md:border-solid md:border-theme rounded-none md:rounded-[var(--radius)]">
          <div className="p-6 md:p-8 border-b border-theme bg-input/50">
            <h2 className="font-serif text-2xl font-bold text-main mb-1 truncate tracking-tight">
              {config.partner1 && config.partner2
                ? `${config.partner1} & ${config.partner2}`
                : 'EverAfter'}
            </h2>
            <p className="text-muted text-xs font-bold uppercase tracking-widest mt-2">
              Wedding Studio
            </p>
          </div>

          <nav className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar pb-20">
            {NAV_CATEGORIES.map((category) => (
              <div key={category.title}>
                <h4 className="px-4 text-[10px] font-bold text-muted uppercase tracking-widest mb-2 opacity-70">
                  {category.title}
                </h4>
                <div className="space-y-1">
                  {category.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setCurrentView(item.id);
                          setIsMobileMenu(false);
                        }}
                        className={`w-full flex items-center px-4 py-3 rounded-2xl transition-all duration-300 font-bold text-sm cursor-pointer border border-transparent
                          ${
                            isActive
                              ? 'shadow-md bg-accent text-accent-text'
                              : 'text-muted hover:border-theme hover-text-main'
                          }
                        `}
                      >
                        <Icon
                          size={18}
                          className={`mr-3 ${
                            isActive ? 'opacity-100' : 'opacity-70'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-10 overflow-y-auto h-screen relative z-0 custom-scrollbar">
        <div className="max-w-6xl mx-auto pb-24">{renderContent()}</div>
      </main>
    </div>
  );
}
