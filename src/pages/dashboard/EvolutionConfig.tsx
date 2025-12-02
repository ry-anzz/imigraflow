import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle2, XCircle, Loader2, Plus, Trash2, RefreshCw, QrCode } from "lucide-react";
import { useEvolutionInstances } from "@/hooks/useEvolutionInstances";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

export default function EvolutionConfig() {
  const { user } = useAuth();
  const { 
    instances, 
    isLoading, 
    createInstance, 
    checkStatus, 
    disconnectInstance,
  } = useEvolutionInstances();
  const [showQrModal, setShowQrModal] = useState(false);
  const [selectedInstance, setSelectedInstance] = useState<any>(null);

 const handleCreateInstance = async () => {
    if (!user) return;
    
    // 1. Busca o ID da empresa (tenant_id) do usuário logado
    const { data: profile } = await supabase
      .from('profiles')
      .select('tenant_id')
      .eq('id', user.id)
      .single();

    if (profile && profile.tenant_id) {
      // 2. Envia o ID real para o robô iniciar com a configuração certa
      console.log("Iniciando robô para empresa:", profile.tenant_id);
      await createInstance.mutateAsync(profile.tenant_id);
    } else {
      console.error("Perfil ou Tenant não encontrado");
    }
  };

  const openQrModal = (instance: any) => {
    setSelectedInstance(instance);
    setShowQrModal(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'connected':
        return <Badge className="bg-green-500"><CheckCircle2 className="w-3 h-3 mr-1" />Conectado</Badge>;
      case 'disconnected':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Desconectado</Badge>;
      case 'connecting':
        return <Badge variant="secondary"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Conectando</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">WhatsApp Business</h1>
          <p className="text-muted-foreground">Gerencie suas conexões WhatsApp</p>
        </div>
        
        <Button 
          onClick={handleCreateInstance} 
          disabled={createInstance.isPending}
        >
          {createInstance.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          <Plus className="w-4 h-4 mr-2" />
          Nova Instância
        </Button>
      </div>

      <div className="grid gap-4">
        {instances.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center p-8">
              <p className="text-muted-foreground mb-4">Nenhuma instância WhatsApp configurada</p>
              <Button onClick={handleCreateInstance} disabled={createInstance.isPending}>
                {createInstance.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeira Instância
              </Button>
            </CardContent>
          </Card>
        ) : (
          instances.map((instance) => (
            <Card key={instance.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{instance.instance_name}</CardTitle>
                    <CardDescription>
                      {instance.phone_number || 'Aguardando conexão'}
                    </CardDescription>
                  </div>
                  {getStatusBadge(instance.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {instance.status === 'connecting' && instance.qr_code && (
                  <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
                    <p className="text-sm font-medium mb-2">Escaneie este QR Code:</p>
                    <img 
                      src={instance.qr_code} 
                      alt="QR Code WhatsApp" 
                      className="w-64 h-64 border-4 border-white rounded"
                    />
                    <p className="text-xs text-muted-foreground mt-2 text-center">
                      Abra o WhatsApp → Dispositivos conectados → Conectar um dispositivo
                    </p>
                  </div>
                )}

                <div className="space-y-2 text-sm">
                  {instance.last_connected_at && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Última conexão:</span>
                      <span>{new Date(instance.last_connected_at).toLocaleString('pt-BR')}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Webhook:</span>
                    <span>{instance.webhook_configured ? '✅ Configurado' : '❌ Não configurado'}</span>
                  </div>
                </div>
                
                <div className="flex gap-2 pt-4">
                  {instance.status === 'connecting' && instance.qr_code && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openQrModal(instance)}
                    >
                      <QrCode className="w-4 h-4 mr-2" />
                      Ver QR Code
                    </Button>
                  )}
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => checkStatus.mutate(instance.id)}
                    disabled={checkStatus.isPending}
                  >
                    {checkStatus.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Atualizar
                  </Button>
                  
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => disconnectInstance.mutate(instance.id)}
                    disabled={disconnectInstance.isPending}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Remover
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={showQrModal} onOpenChange={setShowQrModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Conectar WhatsApp</DialogTitle>
            <DialogDescription>
              Escaneie o QR code com seu WhatsApp
            </DialogDescription>
          </DialogHeader>
          
          {selectedInstance?.qr_code && (
            <div className="flex flex-col items-center gap-4">
              <img 
                src={selectedInstance.qr_code} 
                alt="QR Code WhatsApp" 
                className="w-80 h-80 border-4 border-primary rounded"
              />
              
              <div className="text-center space-y-2">
                <div className="flex items-center gap-2 justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Aguardando escaneamento...</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  1. Abra o WhatsApp no seu celular<br />
                  2. Vá em Configurações → Dispositivos conectados<br />
                  3. Toque em "Conectar um dispositivo"<br />
                  4. Escaneie este QR code
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Card>
        <CardHeader>
          <CardTitle>Como Funciona</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Cada instância WhatsApp pode estar conectada em apenas um número de telefone por vez.
            Você pode criar múltiplas instâncias se precisar gerenciar vários números.
          </p>
          
          <div className="space-y-2 text-sm">
            <h4 className="font-medium">Passos para conectar:</h4>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>Clique em "Nova Instância" para criar uma conexão WhatsApp</li>
              <li>Um QR code será gerado automaticamente</li>
              <li>Escaneie o QR code com seu WhatsApp Business</li>
              <li>Aguarde a confirmação de conexão</li>
              <li>Pronto! Suas mensagens serão sincronizadas automaticamente</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
