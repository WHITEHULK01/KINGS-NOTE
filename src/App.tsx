import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Plus, 
  Search as SearchIcon, 
  Filter, 
  Grid2X2, 
  List as ListIcon,
  PlusCircle,
  Download,
  AlertTriangle
} from 'lucide-react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  addDoc, 
  serverTimestamp,
  doc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';
import { Toaster, toast } from 'sonner';
import Fuse from 'fuse.js';

import { db, auth, googleProvider } from './lib/firebase';
import { encrypt, decrypt, setEncryptionKey, isKeySet, clearKey } from './lib/encryption';
import { Sidebar } from './components/Sidebar';
import { ItemCard } from './components/ItemCard';
import { AuthOverlay } from './components/AuthOverlay';
import { ItemEditor } from './components/ItemEditor';
import { SettingsModal } from './components/SettingsModal';
import { Item, DecryptedItem, ItemType, Category } from './types';
import { cn, generateId } from './lib/utils';
import './lib/i18n';

export default function App() {
  const { t, i18n } = useTranslation();
  const [user, setUser] = useState<any>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [decryptedItems, setDecryptedItems] = useState<DecryptedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState<ItemType | 'all' | 'category' | 'tag'>('all');
  const [activeId, setActiveId] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [isEncryptionActive, setIsEncryptionActive] = useState(isKeySet());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedItem, setSelectedItem] = useState<DecryptedItem | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language || 'en');
  const [darkMode, setDarkMode] = useState(false);

  // Auth Listener
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) {
        setItems([]);
        setDecryptedItems([]);
        setCategories([]);
        clearKey();
        setIsEncryptionActive(false);
      }
      setLoading(false);
    });
  }, []);

  // Data Listeners
  useEffect(() => {
    if (!user) return;

    const qItems = query(
      collection(db, 'items'),
      where('ownerId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribeItems = onSnapshot(qItems, (snapshot) => {
      const newItems = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Item));
      setItems(newItems);
    }, (error) => {
      console.error("Firestore Listener Error:", error);
      toast.error("Failed to sync data.");
    });

    const qCats = query(
      collection(db, 'categories'),
      where('ownerId', '==', user.uid)
    );

    const unsubscribeCats = onSnapshot(qCats, (snapshot) => {
      const newCats = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Category));
      setCategories(newCats);
    });

    return () => {
      unsubscribeItems();
      unsubscribeCats();
    };
  }, [user]);

  // Decryption Effect
  useEffect(() => {
    const decryptAll = async () => {
      if (!isEncryptionActive || items.length === 0) {
        if (items.length === 0) setDecryptedItems([]);
        return;
      }
      
      try {
        const results = await Promise.all(items.map(async (item) => {
          try {
            const decTitle = await decrypt(item.title);
            const decContent = await decrypt(item.content);
            let decFields = {};
            
            if (item.customFields && typeof item.customFields === 'string') {
              try {
                decFields = JSON.parse(await decrypt(item.customFields));
              } catch {
                console.warn(`Failed to decrypt custom fields for item: ${item.id}`);
              }
            }

            return {
              ...item,
              title: decTitle,
              content: decContent,
              customFields: decFields,
              isDecrypted: true
            } as DecryptedItem;
          } catch (e) {
             // Silently handle legacy or corrupted data
             return { 
               ...item, 
               title: '[Encrypted]', 
               content: 'This item was encrypted with a different key or is corrupted.',
               isDecrypted: false 
             } as unknown as DecryptedItem;
          }
        }));
        setDecryptedItems(results);
      } catch (err) {
        console.error("Batch decryption error:", err);
      }
    };

    decryptAll();
  }, [items, isEncryptionActive]);

  const handleLogin = useCallback(() => {
    signInWithPopup(auth, googleProvider).catch(err => {
      toast.error("Login failed: " + err.message);
    });
  }, []);

  const handleLogout = useCallback(() => {
    signOut(auth);
  }, []);

  const handleSetPassphrase = useCallback(async (pass: string) => {
    try {
      await setEncryptionKey(pass);
      setIsEncryptionActive(true);
      toast.success("Vault unlocked successfully!");
    } catch (err) {
      toast.error("Failed to initialize encryption key.");
    }
  }, []);

  const addItem = async (type: ItemType) => {
    if (!user || !isEncryptionActive) return;

    try {
      const title = `New ${type.charAt(0).toUpperCase() + type.slice(1)}`;
      const content = type === 'link' || type === 'webapp' ? 'https://' : 'Start typing...';
      
      const tags: string[] = [];
      if (activeType === 'tag' && activeId) tags.push(activeId);
      
      const encryptedTitle = await encrypt(title);
      const encryptedContent = await encrypt(content);

      const docRef = await addDoc(collection(db, 'items'), {
        type,
        title: encryptedTitle,
        content: encryptedContent,
        tags,
        categoryId: activeType === 'category' ? activeId : null,
        ownerId: user.uid,
        collaborators: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      // Auto open editor
      const newItem: DecryptedItem = {
        id: docRef.id,
        type,
        title,
        content,
        tags,
        categoryId: activeType === 'category' ? activeId : undefined,
        ownerId: user.uid,
        collaborators: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isDecrypted: true
      };
      setSelectedItem(newItem);

      toast.success(`${type} created!`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to create item.");
    }
  };

  const saveItem = async (updates: Partial<DecryptedItem>) => {
    if (!selectedItem || !user) return;
    
    try {
      const encryptedUpdates: any = {
        updatedAt: serverTimestamp()
      };

      if (updates.title) encryptedUpdates.title = await encrypt(updates.title);
      if (updates.content) encryptedUpdates.content = await encrypt(updates.content);
      if (updates.tags) encryptedUpdates.tags = updates.tags;
      if (updates.categoryId) encryptedUpdates.categoryId = updates.categoryId;
      if (updates.customFields) {
        encryptedUpdates.customFields = await encrypt(JSON.stringify(updates.customFields));
      }

      await updateDoc(doc(db, 'items', selectedItem.id), encryptedUpdates);
      toast.success("Changes saved.");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save changes.");
    }
  };

  const deleteItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'items', id));
      setSelectedItem(null);
      toast.success("Item deleted.");
    } catch (err) {
      toast.error("Failed to delete.");
    }
  };

  const addCategory = async (name: string) => {
    if (!user || !isEncryptionActive) return;
    try {
      const encryptedName = await encrypt(name);
      await addDoc(collection(db, 'categories'), {
        name: encryptedName,
        ownerId: user.uid,
        collaborators: [],
        createdAt: serverTimestamp()
      });
      toast.success("Category created!");
    } catch (err) {
      toast.error("Failed to create category.");
    }
  };

  const [decryptedCategories, setDecryptedCategories] = useState<any[]>([]);

  // Category Decryption
  useEffect(() => {
    const decryptCats = async () => {
      if (!isEncryptionActive || categories.length === 0) {
        if (categories.length === 0) setDecryptedCategories([]);
        return;
      }
      try {
        const results = await Promise.all(categories.map(async (cat) => {
          try {
            return { 
              ...cat, 
              name: await decrypt(cat.name),
              isDecrypted: true 
            };
          } catch {
            return { 
              ...cat, 
              name: 'Locked Category',
              isDecrypted: false 
            };
          }
        }));
        setDecryptedCategories(results);
      } catch (err) {
        console.error(err);
      }
    };
    decryptCats();
  }, [categories, isEncryptionActive]);

  const handleResetVault = useCallback(() => {
    if (confirm("This will clear your local decryption key. You will need your passphrase to re-access your data. Continue?")) {
      clearKey();
      setIsEncryptionActive(false);
      setIsSettingsOpen(false);
      toast.info("Local vault cleared.");
    }
  }, []);

  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang);
    setCurrentLanguage(lang);
  };

  // Theme Sync
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const filteredItems = useMemo(() => {
    let result = decryptedItems;
    
    if (activeType === 'category') {
      result = result.filter(i => i.categoryId === activeId);
    } else if (activeType === 'tag') {
      result = result.filter(i => i.tags.includes(activeId || ''));
    } else if (activeType !== 'all') {
      result = result.filter(i => i.type === activeType);
    }

    if (searchQuery) {
      const fuse = new Fuse(result, {
        keys: ['title', 'content', 'tags'],
        threshold: 0.3
      });
      result = fuse.search(searchQuery).map(r => r.item);
    }

    return result;
  }, [decryptedItems, activeType, activeId, searchQuery]);

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(decryptedItems, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "kingsnote_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    toast.success("Data exported successfully!");
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#E4E3E0]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#141414]" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#F0EFEC] dark:bg-[#151413] text-[#141414] dark:text-[#E4E3E0] font-sans selection:bg-[#141414] selection:text-[#E4E3E0] transition-colors">
      <Toaster position="top-right" richColors />
      
      <AuthOverlay 
        user={user} 
        onLogin={handleLogin} 
        onSetPassphrase={handleSetPassphrase} 
        isKeySet={isEncryptionActive} 
      />

      {user && isEncryptionActive && (
        <>
            <Sidebar 
              activeType={activeType} 
              activeId={activeId}
              onSelect={(t, id) => {
                setActiveType(t as any);
                setActiveId(id);
              }} 
              onLogout={handleLogout}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
              categories={decryptedCategories}
              onAddCategory={addCategory}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />
          
          <main className="flex-1 flex flex-col min-w-0">
            {/* Top Bar */}
            <header className="h-16 bg-[#E4E3E0] dark:bg-[#1A1918] border-b border-[#141414] dark:border-[#2A2928] flex items-center justify-between px-8 z-10 sticky top-0 transition-colors">
              <div className="flex-1 max-w-xl relative">
                <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
                <input 
                  type="text" 
                  placeholder={t('search_placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#F0EFEC] dark:bg-[#252423] border border-[#141414]/20 dark:border-white/10 rounded-md py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#141414] dark:focus:ring-[#E4E3E0] transition-all dark:text-[#E4E3E0]"
                />
              </div>

              <div className="flex items-center gap-4 ml-8">
                <div className="flex bg-[#F0EFEC] dark:bg-[#252423] border border-[#141414]/20 dark:border-white/10 rounded-md p-0.5">
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={cn("p-1.5 rounded transition-all", viewMode === 'grid' ? "bg-[#141414] text-[#E4E3E0] dark:bg-[#E4E3E0] dark:text-[#141414]" : "opacity-40 hover:opacity-100")}
                  >
                    <Grid2X2 size={16} />
                  </button>
                  <button 
                    onClick={() => setViewMode('list')}
                    className={cn("p-1.5 rounded transition-all", viewMode === 'list' ? "bg-[#141414] text-[#E4E3E0] dark:bg-[#E4E3E0] dark:text-[#141414]" : "opacity-40 hover:opacity-100")}
                  >
                    <ListIcon size={16} />
                  </button>
                </div>
                
                <button 
                  onClick={handleExport}
                  className="p-2 border border-[#141414]/20 dark:border-white/10 rounded-md hover:bg-[#141414] dark:hover:bg-[#E4E3E0] hover:text-[#E4E3E0] dark:hover:text-[#141414] transition-all"
                  title="Export Data"
                >
                  <Download size={18} />
                </button>

                <button 
                  onClick={() => addItem('note')}
                  className="flex items-center gap-2 bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] px-4 py-2 rounded-md hover:bg-black/80 dark:hover:bg-white/80 transition-all font-medium text-sm"
                >
                  <Plus size={18} />
                  {t('new_item')}
                </button>
              </div>
            </header>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-8">
               <div className="mb-8 flex items-end justify-between border-b border-[#141414]/10 dark:border-white/10 pb-4">
                  <div className="space-y-1">
                    <h2 className="text-3xl font-serif italic tracking-tighter">
                      {t(activeType === 'all' ? 'all_items' : activeType + 's')}
                    </h2>
                    <p className="text-xs font-mono uppercase tracking-widest text-[#141414]/50 dark:text-[#E4E3E0]/30">
                      {filteredItems.length} items found
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button className="text-[10px] uppercase font-mono tracking-widest px-3 py-1 border border-black/10 dark:border-white/10 rounded hover:bg-black/5 dark:hover:bg-white/5">
                      Recent
                    </button>
                    <button className="text-[10px] uppercase font-mono tracking-widest px-3 py-1 border border-black/10 dark:border-white/10 rounded hover:bg-black/5 dark:hover:bg-white/5">
                      A-Z
                    </button>
                  </div>
               </div>

               {filteredItems.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-[#141414]/10 dark:border-white/10 rounded-xl space-y-4">
                    <AlertTriangle size={32} className="opacity-20" />
                    <p className="text-[#141414]/40 dark:text-[#E4E3E0]/20 font-serif italic text-lg">{t('no_items')}</p>
                 </div>
               ) : (
                 <div className={cn(
                   "grid gap-6",
                   viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
                 )}>
                   {filteredItems.map((item) => (
                     <ItemCard 
                       key={item.id} 
                       item={item} 
                       onClick={(i) => setSelectedItem(i)} 
                     />
                   ))}
                 </div>
               )}
            </div>

            {selectedItem && (
               <ItemEditor 
                 item={selectedItem}
                 isOpen={!!selectedItem}
                 onClose={() => setSelectedItem(null)}
                 onSave={saveItem}
                 onDelete={deleteItem}
               />
            )}

            <SettingsModal 
              isOpen={isSettingsOpen}
              onClose={() => setIsSettingsOpen(false)}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
              language={currentLanguage}
              onLanguageChange={handleLanguageChange}
              onExport={handleExport}
              onResetVault={handleResetVault}
            />
            
            {/* Footer / Offline Status */}
            <footer className="px-8 py-2 bg-[#E4E3E0] dark:bg-[#1A1918] border-t border-[#141414] dark:border-[#2A2928] flex justify-between items-center transition-colors">
              <div className="flex items-center gap-4">
                 <div className="flex items-center gap-2 text-[10px] font-mono text-green-600 dark:text-green-400">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    SYNCED
                 </div>
                 <div className="h-3 w-[1px] bg-black/10 dark:bg-white/10" />
                 <div className="text-[10px] font-mono opacity-40">
                    VERSION 1.0.4-PRECORE
                 </div>
              </div>
              <div className="flex items-center gap-4 text-[10px] font-mono opacity-40 uppercase tracking-widest">
                 E2EE: ACTIVE (AES-256-GCM)
              </div>
            </footer>
          </main>
        </>
      )}
    </div>
  );
}
