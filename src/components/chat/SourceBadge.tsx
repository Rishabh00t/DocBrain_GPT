import { FileText, Globe } from 'lucide-react';

interface SourceBadgeProps {
  source: string;
}

export const SourceBadge = ({ source }: SourceBadgeProps) => {
  const isGeneralKnowledge = source === "general knowledge based question";

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors cursor-default">
      {isGeneralKnowledge ? (
        <Globe className="w-3 h-3" />
      ) : (
        <FileText className="w-3 h-3" />
      )}
      {source}
    </span>
  );
};
