import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Paperclip, Image as ImageIcon, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { AudioRecorder } from './AudioRecorder';

interface MediaUploadProps {
  onUpload: (file: File, type: 'audio' | 'image' | 'document') => Promise<void>;
  disabled?: boolean;
}

export const MediaUpload = ({ onUpload, disabled }: MediaUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<{ type: string; url: string } | null>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'document') => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (max 20MB)
    if (file.size > 20 * 1024 * 1024) {
      toast.error('Arquivo muito grande. Máximo 20MB');
      return;
    }

    // Validate file types
    if (type === 'image' && !file.type.startsWith('image/')) {
      toast.error('Tipo de arquivo inválido. Use JPG, PNG, WEBP ou GIF');
      return;
    }

    if (type === 'document' && !['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/plain'].includes(file.type)) {
      toast.error('Tipo de arquivo inválido. Use PDF, DOCX, XLSX ou TXT');
      return;
    }

    try {
      setIsUploading(true);

      // Create preview for images
      if (type === 'image') {
        const reader = new FileReader();
        reader.onload = (e) => {
          setPreview({ type: 'image', url: e.target?.result as string });
        };
        reader.readAsDataURL(file);
      }

      await onUpload(file, type);
      setPreview(null);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Erro ao enviar arquivo');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAudioRecorded = async (audioBlob: Blob) => {
    try {
      setIsUploading(true);
      const file = new File([audioBlob], `audio-${Date.now()}.webm`, { type: 'audio/webm' });
      await onUpload(file, 'audio');
    } catch (error) {
      console.error('Audio upload error:', error);
      toast.error('Erro ao enviar áudio');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {preview && (
        <div className="relative inline-block">
          {preview.type === 'image' && (
            <img src={preview.url} alt="Preview" className="h-20 w-20 object-cover rounded" />
          )}
          <button
            onClick={() => setPreview(null)}
            className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      <div className="flex gap-1">
        <AudioRecorder onRecordingComplete={handleAudioRecorded} disabled={disabled || isUploading} />

        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled || isUploading}
          onClick={() => document.getElementById('image-input')?.click()}
          title="Enviar imagem"
        >
          {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled || isUploading}
          onClick={() => document.getElementById('document-input')?.click()}
          title="Enviar documento"
        >
          <Paperclip className="h-4 w-4" />
        </Button>
      </div>

      <input
        id="image-input"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => handleFileSelect(e, 'image')}
      />

      <input
        id="document-input"
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
        className="hidden"
        onChange={(e) => handleFileSelect(e, 'document')}
      />
    </div>
  );
};
