import { useTranslation } from 'react-i18next';
import { 
  X, 
  Moon, 
  Sun, 
  Languages, 
  ShieldAlert, 
  Download, 
  Trash2, 
  Monitor,
  Github
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/src/lib/utils';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  language: string;
  onLanguageChange: (lang: string) => void;
  onExport: () => void;
  onResetVault: () => void;
}

export const SettingsModal = ({ 
  isOpen, 
  onClose, 
  darkMode, 
  onToggleDarkMode, 
  language,
  onLanguageChange,
  onExport,
  onResetVault
}: SettingsModalProps) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#F0EFEC] dark:bg-[#1A1918] w-full max-w-2xl overflow-hidden flex flex-col border border-[#141414] dark:border-white/10 shadow-[20px_20px_0px_0px_#141414] dark:shadow-[20px_20px_0px_0px_#2A2928]"
      >
        {/* Header */}
        <div className="p-6 border-b border-[#141414] dark:border-white/10 flex items-center justify-between">
           <h2 className="text-2xl font-serif italic dark:text-[#E4E3E0]">{t('settings')}</h2>
           <button onClick={onClose} className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full dark:text-[#E4E3E0]">
             <X size={20} />
           </button>
        </div>

        <div className="p-8 space-y-8 overflow-y-auto">
          {/* Appearance */}
          <section className="space-y-4">
            <h3 className="text-[10px] font-mono uppercase tracking-widest opacity-40 flex items-center gap-2">
              <Monitor size={14} /> Appearance
            </h3>
            <div className="flex items-center justify-between p-4 bg-white dark:bg-[#252423] border border-black/5 dark:border-white/5 rounded-xl">
               <div className="space-y-0.5">
                  <p className="text-sm font-medium dark:text-[#E4E3E0]">{t('dark_mode')}</p>
                  <p className="text-xs opacity-40 italic">Switch between light and dark themes</p>
               </div>
               <button 
                 onClick={onToggleDarkMode}
                 className={cn(
                   "w-12 h-6 rounded-full transition-all relative",
                   darkMode ? "bg-amber-400" : "bg-slate-200"
                 )}
               >
                 <div className={cn(
                   "absolute top-1 w-4 h-4 rounded-full transition-all bg-white shadow-sm flex items-center justify-center",
                   darkMode ? "left-7" : "left-1"
                 )}>
                   {darkMode ? <Moon size={10} className="text-amber-600" /> : <Sun size={10} className="text-slate-400" />}
                 </div>
               </button>
            </div>
          </section>

          {/* Language */}
          <section className="space-y-4">
            <h3 className="text-[10px] font-mono uppercase tracking-widest opacity-40 flex items-center gap-2">
              <Languages size={14} /> Localization
            </h3>
            <div className="grid grid-cols-2 gap-4">
               {['en', 'es'].map((lang) => (
                 <button
                   key={lang}
                   onClick={() => onLanguageChange(lang)}
                   className={cn(
                     "p-4 border text-left rounded-xl transition-all",
                     language === lang 
                       ? "border-[#141414] dark:border-[#E4E3E0] bg-[#141414] text-[#E4E3E0] dark:bg-[#E4E3E0] dark:text-[#141414]" 
                       : "border-black/5 dark:border-white/5 bg-white dark:bg-[#252423] hover:border-black/20"
                   )}
                 >
                   <p className="text-sm font-medium uppercase">{lang === 'en' ? 'English' : 'Español'}</p>
                   <p className="text-[10px] opacity-40 italic">{lang === 'en' ? 'System Default' : 'Traducción'}</p>
                 </button>
               ))}
            </div>
          </section>

          {/* Security & Data */}
          <section className="space-y-4">
            <h3 className="text-[10px] font-mono uppercase tracking-widest opacity-40 flex items-center gap-2 text-red-500">
              <ShieldAlert size={14} /> Danger Zone
            </h3>
            <div className="space-y-3">
              <button 
                onClick={onExport}
                className="w-full flex items-center justify-between p-4 bg-white dark:bg-[#252423] border border-black/5 dark:border-white/5 rounded-xl hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-all"
              >
                <div className="flex items-center gap-3">
                  <Download size={18} className="text-blue-500" />
                  <span className="text-sm font-medium dark:text-[#E4E3E0]">{t('export_data')}</span>
                </div>
                <p className="text-[10px] font-mono opacity-30">.JSON</p>
              </button>

              <button 
                onClick={onResetVault}
                className="w-full flex items-center justify-between p-4 bg-white dark:bg-[#252423] border border-red-500/20 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10 transition-all text-red-600"
              >
                <div className="flex items-center gap-3">
                  <Trash2 size={18} />
                  <span className="text-sm font-medium uppercase tracking-tighter">Destroy Local Vault</span>
                </div>
                <p className="text-[10px] font-mono opacity-50 italic">Resets Passphrase</p>
              </button>
            </div>
          </section>
        </div>

        <div className="p-6 bg-[#E4E3E0] dark:bg-[#252423] border-t border-[#141414] dark:border-white/10 flex items-center justify-between">
           <div className="flex items-center gap-2 text-[10px] font-mono opacity-40 italic">
              <Github size={12} /> v1.0.4-stable
           </div>
           <button 
             onClick={onClose}
             className="bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] px-6 py-2 text-sm font-medium hover:scale-105 transition-transform"
           >
             Close
           </button>
        </div>
      </motion.div>
    </div>
  );
};
