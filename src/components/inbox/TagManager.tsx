import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Plus, X } from 'lucide-react';
import { useConversationTags } from '@/hooks/useConversationTags';

interface TagManagerProps {
  conversationId: string;
}

export const TagManager = ({ conversationId }: TagManagerProps) => {
  const { availableTags, conversationTags, addTag, removeTag, createTag } = useConversationTags(conversationId);
  const [isCreating, setIsCreating] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#808080');

  const handleAddTag = (tagId: string) => {
    addTag.mutate({ conversationId, tagId });
  };

  const handleRemoveTag = (tagId: string) => {
    removeTag.mutate({ conversationId, tagId });
  };

  const handleCreateTag = () => {
    if (!newTagName.trim()) return;

    createTag.mutate(
      {
        name: newTagName,
        color: newTagColor,
        category: 'custom',
      },
      {
        onSuccess: () => {
          setNewTagName('');
          setNewTagColor('#808080');
          setIsCreating(false);
        },
      }
    );
  };

  const getCategoryLabel = (category: string | null) => {
    switch (category) {
      case 'case_type':
        return 'Tipo de Caso';
      case 'status':
        return 'Status';
      case 'priority':
        return 'Prioridade';
      default:
        return 'Outros';
    }
  };

  const groupedTags = availableTags.reduce((acc, tag) => {
    const category = tag.category || 'custom';
    if (!acc[category]) acc[category] = [];
    acc[category].push(tag);
    return acc;
  }, {} as Record<string, typeof availableTags>);

  const conversationTagIds = conversationTags.map(t => t.id);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {conversationTags.map((tag) => (
          <Badge
            key={tag.id}
            style={{ backgroundColor: tag.color }}
            className="text-white pl-2 pr-1"
          >
            {tag.name}
            <button
              onClick={() => handleRemoveTag(tag.id)}
              className="ml-1 hover:bg-white/20 rounded-full p-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="w-full">
            <Plus className="h-3 w-3 mr-1" />
            Adicionar Tag
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 max-h-96 overflow-y-auto" align="start">
          <div className="space-y-4">
            {Object.entries(groupedTags).map(([category, tags]) => (
              <div key={category}>
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  {getCategoryLabel(category)}
                </p>
                <div className="flex flex-wrap gap-1">
                  {tags.map((tag) => {
                    const isSelected = conversationTagIds.includes(tag.id);
                    return (
                      <Badge
                        key={tag.id}
                        style={{
                          backgroundColor: isSelected ? tag.color : 'transparent',
                          borderColor: tag.color,
                          color: isSelected ? 'white' : tag.color,
                        }}
                        className="cursor-pointer border"
                        onClick={() => isSelected ? handleRemoveTag(tag.id) : handleAddTag(tag.id)}
                      >
                        {tag.name}
                      </Badge>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="pt-3 border-t">
              {!isCreating ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => setIsCreating(true)}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Criar Nova Tag
                </Button>
              ) : (
                <div className="space-y-2">
                  <Input
                    placeholder="Nome da tag"
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={newTagColor}
                      onChange={(e) => setNewTagColor(e.target.value)}
                      className="w-16"
                    />
                    <Button size="sm" onClick={handleCreateTag} className="flex-1">
                      Criar
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setIsCreating(false);
                        setNewTagName('');
                        setNewTagColor('#808080');
                      }}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
