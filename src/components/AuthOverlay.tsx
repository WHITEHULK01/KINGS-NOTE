import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Key, Eye, EyeOff, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AuthOverlayProps {
  user: any;
  onLogin: () => void;
  onSetPassphrase: (passphrase: string) => void;
  isKeySet: boolean;
}

export const AuthOverlay = ({ user, onLogin, onSetPassphrase, isKeySet }: AuthOverlayProps) => {
  const { t } = useTranslation();
  const [passphrase, setPassphrase] = useState('');
  const [showPass, setShowPass] = useState(false);

  if (!user) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#E4E3E0] p-4">
        <div className="max-w-md w-full text-center space-y-8">
          <div className="inline-flex w-20 h-20 bg-[#141414] rounded-2xl items-center justify-center transform -rotate-12 mb-4">
             <div className="w-10 h-10 bg-[#E4E3E0] transform rotate-45 flex items-center justify-center">
                <Shield size={24} className="text-[#141414] transform -rotate-45" />
             </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-serif italic tracking-tighter text-[#141414]">
              {t('app_name')}
            </h1>
            <p className="text-[#141414]/60 font-sans tracking-tight">
              An end-to-end encrypted knowledge base.
            </p>
          </div>
          
          <button
            onClick={onLogin}
            className="w-full flex items-center justify-center gap-3 bg-[#141414] text-[#E4E3E0] py-4 rounded-xl font-medium hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[8px_8px_0px_0px_#A09E96]"
          >
            <LogIn size={20} />
            {t('login_with_google')}
          </button>
        </div>
      </div>
    );
  }

  if (!isKeySet) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#E4E3E0] p-4 animate-in fade-in duration-500">
        <div className="max-w-md w-full space-y-8">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 border-2 border-amber-200">
               <Key size={32} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-serif italic text-[#141414]">{t('encryption_passphrase')}</h2>
              <p className="text-sm text-[#141414]/60">{t('enter_passphrase')}</p>
            </div>
          </div>

          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if (passphrase) onSetPassphrase(passphrase);
            }}
            className="space-y-6"
          >
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                autoFocus
                className="w-full bg-white border-2 border-[#141414] px-4 py-4 pr-12 rounded-xl focus:outline-none focus:ring-4 ring-black/5"
                placeholder="Enter your private passphrase"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#141414]/40 hover:text-[#141414]"
              >
                {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <p className="text-[10px] text-center text-[#141414]/40 font-mono uppercase tracking-widest leading-relaxed px-4">
              {t('passphrase_info')}
            </p>

            <button
              type="submit"
              disabled={!passphrase}
              className="w-full bg-[#141414] text-[#E4E3E0] py-4 rounded-xl font-medium hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              Unlock Vault
            </button>
          </form>
        </div>
      </div>
    );
  }

  return null;
};
