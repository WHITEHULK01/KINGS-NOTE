import { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Trash2, 
  Tag as TagIcon, 
  Plus, 
  Hash, 
  ExternalLink,
  Table,
  PlusCircle,
  XCircle,
  Lock
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DecryptedItem, ItemType } from '@/src/types';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/src/lib/utils';
import ReactMarkdown from 'react-markdown';

interface ItemEditorProps {
  item: DecryptedItem;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updates: Partial<DecryptedItem>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const ItemEditor = ({ item, isOpen, onClose, onSave, onDelete }: ItemEditorProps) => {
  const { t } = useTranslation();
  const [editItem, setEditItem] = useState<DecryptedItem>(item);
  const [isSaving, setIsSaving] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [activeTab, setActiveTab] = useState<'content' | 'preview' | 'fields'>('content');

  useEffect(() => {
    setEditItem(item);
  }, [item]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setIsSaving(true);
    await onSave(editItem);
    setIsSaving(false);
    onClose();
  };

  const addTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTag && !editItem.tags.includes(newTag)) {
      setEditItem({ ...editItem, tags: [...editItem.tags, newTag] });
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setEditItem({ ...editItem, tags: editItem.tags.filter(t => t !== tag) });
  };

  const addCustomField = () => {
    const key = `field_${Object.keys(editItem.customFields || {}).length + 1}`;
    setEditItem({
      ...editItem,
      customFields: { ...editItem.customFields, [key]: '' }
    });
  };

  const updateCustomField = (key: string, value: string) => {
    setEditItem({
      ...editItem,
      customFields: { ...editItem.customFields, [key]: value }
    });
  };

  const removeCustomField = (key: string) => {
    const newFields = { ...editItem.customFields };
    delete newFields[key];
    setEditItem({ ...editItem, customFields: newFields });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-[#F0EFEC] dark:bg-[#1A1918] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col border border-[#141414] dark:border-white/10 shadow-[10px_10px_0px_0px_#141414] dark:shadow-[10px_10px_0px_0px_#2A2928]"
      >
        {/* Header */}
        <div className="p-6 border-b border-[#141414] dark:border-white/10 flex items-center justify-between bg-[#E4E3E0] dark:bg-[#252423]">
          <div className="flex items-center gap-3">
            <div className="p-2 border border-[#141414] dark:border-white/20 rounded">
              <Plus size={20} className="text-[#141414] dark:text-[#E4E3E0]" />
            </div>
            <h2 className="text-xl font-serif italic dark:text-[#E4E3E0]">
              Edit {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                if (confirm('Are you sure you want to delete this?')) onDelete(item.id);
              }}
              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
            >
              <Trash2 size={20} />
            </button>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded transition-colors dark:text-[#E4E3E0]"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-4 flex gap-4 border-b border-black/5 dark:border-white/5">
          {['content', 'preview', 'fields'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={cn(
                "pb-2 text-xs font-mono uppercase tracking-widest transition-all relative",
                activeTab === tab 
                  ? "text-[#141414] dark:text-[#E4E3E0] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#141414] dark:after:bg-[#E4E3E0]" 
                  : "text-black/30 dark:text-white/20 hover:text-black/60"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {!item.isDecrypted ? (
            <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-red-500/20 rounded-xl space-y-4">
               <Lock size={48} className="text-red-500/40" />
               <div className="text-center space-y-2">
                 <p className="text-red-500 font-serif italic text-lg">Vault Mismatch</p>
                 <p className="text-xs font-mono uppercase tracking-widest opacity-40 max-w-xs">
                   This item was encrypted with a different passphrase or salt. It cannot be viewed or edited.
                 </p>
               </div>
            </div>
          ) : (
            <div className="space-y-4">
              <input 
                type="text" 
                value={editItem.title}
                onChange={(e) => setEditItem({ ...editItem, title: e.target.value })}
                placeholder="Title"
                className="w-full text-4xl font-serif italic bg-transparent border-none focus:ring-0 placeholder:opacity-20 dark:text-[#E4E3E0]"
              />
              
              {activeTab === 'fields' ? (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between border-b border-black/5 dark:border-white/5 pb-2">
                     <h3 className="text-xs font-mono uppercase tracking-widest opacity-40">Custom Fields</h3>
                     <button onClick={addCustomField} className="flex items-center gap-1 text-[10px] font-mono hover:underline">
                        <PlusCircle size={14} /> Add Field
                     </button>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(editItem.customFields || {}).map(([key, value]) => (
                      <div key={key} className="flex gap-2 p-3 bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/5 rounded-lg group">
                        <div className="flex-1 space-y-2">
                          <input 
                            type="text" 
                            value={key}
                            readOnly
                            className="w-full text-[10px] font-mono opacity-40 bg-transparent border-none p-0"
                          />
                          <input 
                            type="text" 
                            value={value as string}
                            onChange={(e) => updateCustomField(key, e.target.value)}
                            className="w-full text-sm font-sans bg-transparent border-none p-0 focus:ring-0 dark:text-[#E4E3E0]"
                          />
                        </div>
                        <button onClick={() => removeCustomField(key)} className="opacity-0 group-hover:opacity-40 hover:!opacity-100 transition-opacity">
                           <XCircle size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : activeTab === 'preview' ? (
                <div className="prose dark:prose-invert max-w-none bg-black/[0.02] dark:bg-white/[0.02] p-6 rounded-xl border border-black/5 dark:border-white/5 font-sans leading-relaxed animate-in fade-in">
                  {item.type === 'note' ? (
                    <ReactMarkdown>{editItem.content}</ReactMarkdown>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-48 space-y-4">
                      <ExternalLink size={32} className="opacity-20" />
                      <a href={editItem.content} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                        {editItem.content}
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <textarea 
                  value={editItem.content}
                  onChange={(e) => setEditItem({ ...editItem, content: e.target.value })}
                  placeholder={item.type === 'note' ? "Start writing markdown..." : "https://"}
                  className="w-full h-96 bg-black/[0.02] dark:bg-white/[0.02] border border-black/10 dark:border-white/10 rounded-xl p-6 focus:ring-2 ring-black/5 dark:ring-white/5 focus:outline-none font-sans leading-relaxed dark:text-[#E4E3E0]"
                />
              )}
            </div>
          )}

          {/* Tags */}
          {item.isDecrypted && (
            <div className="space-y-3">
               <div className="flex items-center gap-2 flex-wrap">
                 {editItem.tags.map(tag => (
                   <span key={tag} className="flex items-center gap-1 bg-[#141414] text-[#E4E3E0] px-3 py-1 rounded-full text-xs transition-transform hover:scale-105">
                     {tag}
                     <button onClick={() => removeTag(tag)} className="opacity-50 hover:opacity-100"><X size={12} /></button>
                   </span>
                 ))}
                 <form onSubmit={addTag} className="inline-block">
                   <input 
                     type="text" 
                     value={newTag}
                     onChange={(e) => setNewTag(e.target.value)}
                     placeholder="# Add tag"
                     className="bg-transparent border-none text-xs font-mono focus:ring-0 p-1 placeholder:opacity-30 dark:text-[#E4E3E0]"
                   />
                 </form>
               </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-[#141414] dark:border-white/10 bg-[#E4E3E0] dark:bg-[#252423] flex items-center justify-between">
           <p className="text-[10px] font-mono opacity-30 uppercase tracking-widest hidden sm:block">
              Last saved: {new Date(editItem.updatedAt?.toDate ? editItem.updatedAt.toDate() : Date.now()).toLocaleString()}
           </p>
           <div className="flex gap-4 w-full sm:w-auto">
             <button 
               onClick={onClose}
               className="flex-1 sm:flex-none px-6 py-2 border border-[#141414] dark:border-white/20 font-medium text-sm hover:bg-black/5 dark:hover:bg-white/5 transition-all dark:text-[#E4E3E0]"
             >
               {t('cancel')}
             </button>
             <button 
               onClick={handleSave}
               disabled={isSaving || !item.isDecrypted}
               className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] px-8 py-2 font-medium text-sm hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
             >
               {isSaving ? (
                 <div className="w-4 h-4 border-2 border-current border-b-transparent animate-spin rounded-full" />
               ) : (
                 <>
                   <Save size={18} />
                   {t('save')}
                 </>
               )}
             </button>
           </div>
        </div>
      </motion.div>
    </div>
  );
};
