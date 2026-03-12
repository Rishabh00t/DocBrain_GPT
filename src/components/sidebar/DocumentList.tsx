import { FileText, Trash2, Loader2 } from 'lucide-react';
import { Document } from '@/types/chat';

interface DocumentListProps {
  documents: Document[];
  onDelete: (id: string) => Promise<void>;
  isLoading?: boolean;
}

export const DocumentList = ({ documents, onDelete, isLoading }: DocumentListProps) => {
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    return ext === 'pdf' ? <span className="text-red-400">PDF</span> : ext === 'docx' || ext === 'doc' ? <span className="text-blue-400">DOC</span> : <span className="text-primary">TXT</span>;
  };

  if (isLoading && documents.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 px-4 glass-card rounded-2xl mx-1">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-3 px-1">
      {documents.length === 0 ? (
        <div className="text-center py-10 glass-card rounded-2xl border-dashed border-white/5 mx-1">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-white/5 flex items-center justify-center">
            <FileText className="w-7 h-7 text-muted-foreground/30" />
          </div>
          <p className="text-[10px] uppercase tracking-widest font-black text-muted-foreground/40">Repository Empty</p>
        </div>
      ) : (
        <div className="space-y-2">
          {documents.map((doc, index) => (
            <div
              key={doc._id}
              className="group flex items-center gap-4 p-4 rounded-2xl glass-card border-transparent hover:border-primary/20 transition-all duration-500 animate-fade-in-up md:max-w-full"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 flex flex-col items-center justify-center flex-shrink-0 text-[8px] font-black border border-white/5 transition-colors group-hover:bg-primary/5 group-hover:border-primary/10">
                {getFileIcon(doc.filename)}
              </div>
              
              <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                <p className="text-xs font-bold text-foreground/90 truncate tracking-tight">
                  {doc.filename}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">
                    {formatFileSize(doc.size)}
                  </span>
                  <div className="w-0.5 h-0.5 rounded-full bg-muted-foreground/20" />
                  <span className="text-[9px] font-bold text-primary/40 italic">Stored</span>
                </div>
              </div>

              <button
                onClick={() => onDelete(doc._id)}
                className="opacity-0 group-hover:opacity-100 p-2.5 rounded-xl hover:bg-destructive/10 text-muted-foreground/40 hover:text-destructive transition-all duration-300"
                title="Eject Asset"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
