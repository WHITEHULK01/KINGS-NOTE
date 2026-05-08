import { memo } from 'react';
import { 
  StickyNote, 
  Link as LinkIcon, 
  Globe, 
  Tag as TagIcon, 
  Folder, 
  Settings, 
  Plus, 
  Search,
  LayoutDashboard,
  LogOut,
  ChevronRight,
  Moon,
  Sun
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/src/lib/utils';
import { ItemType } from '@/src/types';

interface SidebarProps {
  activeType: ItemType | 'all' | 'category' | 'tag';
  activeId?: string;
  onSelect: (type: ItemType | 'all' | 'category' | 'tag', id?: string) => void;
  onLogout: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  categories: any[];
  onAddCategory: (name: string) => void;
  onOpenSettings: () => void;
}

export const Sidebar = memo(({ activeType, activeId, onSelect, onLogout, darkMode, onToggleDarkMode, categories, onAddCategory, onOpenSettings }: SidebarProps) => {
  const { t } = useTranslation();

  const navItems = [
    { id: 'all', label: t('all_items'), icon: LayoutDashboard },
    { id: 'note', label: t('notes'), icon: StickyNote },
    { id: 'link', label: t('links'), icon: LinkIcon },
    { id: 'webapp', label: t('webapps'), icon: Globe },
  ];

  const handleAddCat = () => {
    const name = prompt("Category name:");
    if (name) onAddCategory(name);
  };

  return (
    <div className="flex flex-col h-full bg-[#E4E3E0] dark:bg-[#1A1918] border-r border-[#141414] dark:border-[#2A2928] w-64 transition-colors">
      <div className="p-6 border-bottom border-[#141414] dark:border-[#2A2928]">
        <h1 className="text-xl font-medium tracking-tight flex items-center gap-2 dark:text-[#E4E3E0]">
          <div className="w-6 h-6 bg-[#141414] dark:bg-[#E4E3E0] rounded-sm flex items-center justify-center">
            <div className="w-3 h-3 bg-[#E4E3E0] dark:bg-[#141414] transform rotate-45" />
          </div>
          {t('app_name')}
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item.id as any)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors rounded-md",
              activeType === item.id 
                ? "bg-[#141414] text-[#E4E3E0] dark:bg-[#E4E3E0] dark:text-[#141414]" 
                : "text-[#141414] dark:text-[#E4E3E0]/70 hover:bg-black/5 dark:hover:bg-white/5"
            )}
          >
            <item.icon size={18} />
            {item.label}
          </button>
        ))}

        <div className="pt-8 pb-2 flex items-center justify-between group">
          <p className="px-3 text-[10px] font-mono uppercase tracking-widest text-[#141414]/50 dark:text-[#E4E3E0]/30 italic">
            {t('categories')}
          </p>
          <button 
            onClick={handleAddCat}
            className="opacity-0 group-hover:opacity-50 hover:!opacity-100 p-1 mr-2 dark:text-[#E4E3E0]"
          >
            <Plus size={12} />
          </button>
        </div>
        
        {categories.map(cat => (
          <button 
            key={cat.id}
            onClick={() => onSelect('category', cat.id)}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors text-left",
              activeType === 'category' && activeId === cat.id
                ? "bg-[#141414] text-[#E4E3E0] dark:bg-[#E4E3E0] dark:text-[#141414]"
                : "text-[#141414] dark:text-[#E4E3E0]/70 hover:bg-black/5 dark:hover:bg-white/5"
            )}
          >
            <div className="flex items-center gap-3">
              <Folder size={18} className="opacity-50" />
              {cat.name}
            </div>
            <ChevronRight size={14} className="opacity-30" />
          </button>
        ))}

        <div className="pt-8 pb-2">
          <p className="px-3 text-[10px] font-mono uppercase tracking-widest text-[#141414]/50 dark:text-[#E4E3E0]/30 italic">
            {t('tags')}
          </p>
        </div>
        <div className="px-3 flex flex-wrap gap-2">
          {['work', 'personal', 'ideas', 'important'].map(tag => (
            <span key={tag} className="text-[10px] bg-black/5 dark:bg-white/5 text-[#141414] dark:text-[#E4E3E0]/60 px-2 py-0.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer transition-colors">
              #{tag}
            </span>
          ))}
        </div>
      </nav>

      <div className="p-4 border-t border-[#141414] dark:border-[#2A2928] space-y-1">
        <button 
          onClick={onToggleDarkMode}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[#141414] dark:text-[#E4E3E0]/70 hover:bg-black/5 dark:hover:bg-white/5 rounded-md transition-colors"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          {darkMode ? 'Light Mode' : t('dark_mode')}
        </button>
        <button 
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[#141414] dark:text-[#E4E3E0]/70 hover:bg-black/5 dark:hover:bg-white/5 rounded-md transition-colors text-left"
        >
          <Settings size={18} />
          {t('settings')}
        </button>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-md transition-colors"
        >
          <LogOut size={18} />
          {t('logout')}
        </button>
      </div>
    </div>
  );
});

