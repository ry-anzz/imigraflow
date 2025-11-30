import { Badge } from "@/components/ui/badge";
import { MessageSquare } from "lucide-react";

interface ProviderBadgeProps {
  provider?: string;
  size?: 'sm' | 'md';
}

export const ProviderBadge = ({ size = 'sm' }: ProviderBadgeProps) => {
  return (
    <Badge variant="secondary" className="gap-1">
      <MessageSquare className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
      WhatsApp
    </Badge>
  );
};
