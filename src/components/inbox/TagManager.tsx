import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Plus, X, Tag as TagIcon } from 'lucide-react';
import { useConversationTags, PREDEFINED_TAGS } from '@/hooks/useConversationTags';

interface TagManagerProps {
  conversationId: string;
}

export const TagManager = ({ conversationId }: TagManagerProps) => {
  const { tags, addTag, removeTag } = useConversationTags(conversationId);
  const [newTagName, setNewTagName] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleAddPredefined = (tagName: string) => {
    addTag.mutate({ tag: tagName });
    setIsOpen(false);
  };

  const handleCreateCustom = () => {
    if (!newTagName.trim()) return;
    addTag.mutate({ tag: newTagName.trim() });
    setNewTagName('');
    setIsOpen(false);
  };

  return (
    <div className="flex flex-wrap gap-2 items-center">
      {/* Lista de Tags Ativas */}
      {tags.map((tag) => (
        <Badge
          key={tag.name}
          style={{ backgroundColor: tag.color }}
          className="text-white pl-2 pr-1 hover:bg-opacity-90"
        >
          {tag.name}
          <button
            onClick={() => removeTag.mutate({ tag: tag.name })}
            className="ml-1 hover:bg-white/20 rounded-full p-0.5 transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}

      {/* Botão de Adicionar */}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-6 text-xs border-dashed">
            <Plus className="h-3 w-3 mr-1" />
            Tag
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-3" align="start">
          <div className="space-y-3">
            <div className="space-y-2">
              <h4 className="font-medium text-xs text-muted-foreground">Tags Sugeridas</h4>
              <div className="flex flex-wrap gap-1">
                {PREDEFINED_TAGS.map((pt) => {
                  const isSelected = tags.some(t => t.name === pt.name);
                  if (isSelected) return null; // Não mostra se já tem
                  
                  return (
                    <Badge
                      key={pt.name}
                      style={{ 
                        borderColor: pt.color, 
                        color: pt.color 
                      }}
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() => handleAddPredefined(pt.name)}
                    >
                      {pt.name}
                    </Badge>
                  );
                })}
              </div>
            </div>

            <div className="border-t pt-2">
              <h4 className="font-medium text-xs text-muted-foreground mb-2">Nova Tag</h4>
              <div className="flex gap-2">
                <Input
                  placeholder="Ex: Urgente"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  className="h-8 text-xs"
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateCustom()}
                />
                <Button size="sm" className="h-8" onClick={handleCreateCustom}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};