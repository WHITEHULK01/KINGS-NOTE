import { memo } from 'react';
import { StickyNote, Link as LinkIcon, Globe, MoreVertical, Share2, Tag as TagIcon, Lock } from 'lucide-react';
import { DecryptedItem } from '@/src/types';
import { cn, formatDate } from '@/src/lib/utils';
import { motion } from 'framer-motion';

interface ItemCardProps {
  item: DecryptedItem;
  onClick: (item: DecryptedItem) => void;
}

export const ItemCard = memo(({ item, onClick }: ItemCardProps) => {
  const Icon = item.type === 'note' ? StickyNote : item.type === 'link' ? LinkIcon : Globe;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      onClick={() => onClick(item)}
      className="group bg-white dark:bg-[#252423] border border-[#141414] dark:border-white/10 p-4 cursor-pointer hover:shadow-[4px_4px_0px_0px_#141414] dark:hover:shadow-[4px_4px_0px_0px_#E4E3E0] transition-all flex flex-col h-full"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn(
          "w-10 h-10 flex items-center justify-center border border-[#141414] dark:border-white/10 rounded-sm",
          !item.isDecrypted ? "bg-red-50 dark:bg-red-900/20" : 
          item.type === 'note' ? "bg-amber-100 dark:bg-amber-900/30" : item.type === 'link' ? "bg-blue-100 dark:bg-blue-900/30" : "bg-emerald-100 dark:bg-emerald-900/30"
        )}>
          {!item.isDecrypted ? <Lock size={20} className="text-red-500" /> : <Icon size={20} className="text-[#141414] dark:text-[#E4E3E0]" />}
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded dark:text-[#E4E3E0]"><Share2 size={16} /></button>
          <button className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded dark:text-[#E4E3E0]"><MoreVertical size={16} /></button>
        </div>
      </div>

      <div className="flex-1">
        <h3 className="font-serif italic text-lg mb-2 leading-tight dark:text-[#E4E3E0]">{item.title}</h3>
        <p className="text-sm text-[#141414]/70 dark:text-[#E4E3E0]/60 line-clamp-3 mb-4 font-sans leading-relaxed">
          {item.type === 'link' ? item.content : item.content.substring(0, 150)}
        </p>
      </div>

      <div className="mt-auto pt-4 border-t border-black/5 dark:border-white/5 flex flex-wrap gap-2 mb-3">
        {item.tags.map(tag => (
          <span key={tag} className="flex items-center gap-1 text-[10px] font-mono text-[#141414]/60 dark:text-[#E4E3E0]/40 bg-black/[0.03] dark:bg-white/[0.03] px-2 py-0.5 rounded">
            <TagIcon size={10} />
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono uppercase tracking-widest text-[#141414]/40 dark:text-[#E4E3E0]/20">
          {item.type}
        </span>
        <span className="text-[10px] font-mono text-[#141414]/40 dark:text-[#E4E3E0]/20">
          {formatDate(item.updatedAt?.toDate ? item.updatedAt.toDate() : new Date())}
        </span>
      </div>
    </motion.div>
  );
});
