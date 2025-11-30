import { useState, useEffect } from "react";
import { useAIConfig, Service } from "@/hooks/useAIConfig";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Save, Bot } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function IAConfig() {
  const { config, isLoading, saveConfig, isSaving } = useAIConfig();
  
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a professional immigration assistant specialized in US immigration law. Be helpful, empathetic and professional."
  );
  const [languageDetection, setLanguageDetection] = useState(true);
  const [askName, setAskName] = useState(true);
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(500);
  const [services, setServices] = useState<Service[]>([]);
  const [operatingHours, setOperatingHours] = useState({
    monday: "9-18",
    tuesday: "9-18",
    wednesday: "9-18",
    thursday: "9-18",
    friday: "9-18",
  });

  // Update states when config loads
  useEffect(() => {
    if (config) {
      setBusinessName(config.business_name || "");
      setBusinessDescription(config.business_description || "");
      setSystemPrompt(config.system_prompt);
      setLanguageDetection(config.language_detection_enabled);
      setAskName(config.ask_name_on_first_contact);
      setTemperature(config.temperature);
      setMaxTokens(config.max_tokens);
      setServices(config.services);
      setOperatingHours(config.operating_hours as any);
    }
  }, [config]);

  const handleSave = () => {
    saveConfig({
      business_name: businessName,
      business_description: businessDescription,
      system_prompt: systemPrompt,
      language_detection_enabled: languageDetection,
      ask_name_on_first_contact: askName,
      temperature,
      max_tokens: maxTokens,
      services,
      operating_hours: operatingHours,
    });
  };

  const addService = () => {
    setServices([
      ...services,
      {
        id: crypto.randomUUID(),
        name: "",
        description: "",
        price: 0,
        category: "",
      },
    ]);
  };

  const removeService = (id: string) => {
    setServices(services.filter((s) => s.id !== id));
  };

  const updateService = (id: string, field: keyof Service, value: string | number) => {
    setServices(
      services.map((s) =>
        s.id === id ? { ...s, [field]: value } : s
      )
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Bot className="h-8 w-8" />
            Configuração da IA
          </h1>
          <p className="text-muted-foreground mt-1">
            Configure o comportamento e personalidade da sua assistente de imigração
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} size="lg">
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? "Salvando..." : "Salvar Configurações"}
        </Button>
      </div>

      <Tabs defaultValue="business" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="business">Negócio</TabsTrigger>
          <TabsTrigger value="services">Serviços</TabsTrigger>
          <TabsTrigger value="behavior">Comportamento</TabsTrigger>
          <TabsTrigger value="advanced">Avançado</TabsTrigger>
        </TabsList>

        <TabsContent value="business" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações do Negócio</CardTitle>
              <CardDescription>
                Informações básicas sobre sua empresa que a IA usará no contexto
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="business-name">Nome da Empresa</Label>
                <Input
                  id="business-name"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Exemplo: Silva Immigration Law"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="business-description">Descrição</Label>
                <Textarea
                  id="business-description"
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="Descreva sua empresa e especialidades..."
                  rows={4}
                />
              </div>

              <Separator />

              <div className="space-y-4">
                <Label>Horário de Funcionamento</Label>
                {Object.entries(operatingHours).map(([day, hours]) => (
                  <div key={day} className="flex items-center gap-4">
                    <Label className="w-32 capitalize">{day}</Label>
                    <Input
                      value={hours}
                      onChange={(e) =>
                        setOperatingHours({ ...operatingHours, [day]: e.target.value })
                      }
                      placeholder="9-18"
                      className="w-32"
                    />
                    <span className="text-sm text-muted-foreground">
                      Formato: 9-18 (9h às 18h)
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Serviços Oferecidos</CardTitle>
              <CardDescription>
                Configure os serviços que a IA poderá recomendar (apenas planos Professional e Enterprise)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {services.map((service) => (
                <Card key={service.id} className="p-4">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Nome do Serviço</Label>
                        <Input
                          value={service.name}
                          onChange={(e) => updateService(service.id, "name", e.target.value)}
                          placeholder="Ex: Green Card por Casamento"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Categoria</Label>
                        <Input
                          value={service.category}
                          onChange={(e) => updateService(service.id, "category", e.target.value)}
                          placeholder="Ex: Visto de Residência"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Descrição</Label>
                      <Textarea
                        value={service.description}
                        onChange={(e) => updateService(service.id, "description", e.target.value)}
                        placeholder="Descreva o serviço..."
                        rows={2}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <Label>Preço (USD)</Label>
                        <Input
                          type="number"
                          value={service.price}
                          onChange={(e) => updateService(service.id, "price", parseFloat(e.target.value))}
                          placeholder="0"
                          className="w-32"
                        />
                      </div>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => removeService(service.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}

              <Button onClick={addService} variant="outline" className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                Adicionar Serviço
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="behavior" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Comportamento da IA</CardTitle>
              <CardDescription>
                Personalize como a IA interage com seus clientes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Detecção Automática de Idioma</Label>
                  <p className="text-sm text-muted-foreground">
                    A IA detecta e responde no idioma do cliente
                  </p>
                </div>
                <Switch checked={languageDetection} onCheckedChange={setLanguageDetection} />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Perguntar Nome na Primeira Interação</Label>
                  <p className="text-sm text-muted-foreground">
                    A IA pergunta o nome do cliente para criar conexão
                  </p>
                </div>
                <Switch checked={askName} onCheckedChange={setAskName} />
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Criatividade (Temperature): {temperature}</Label>
                  <Slider
                    value={[temperature]}
                    onValueChange={(value) => setTemperature(value[0])}
                    min={0}
                    max={1}
                    step={0.1}
                    className="w-full"
                  />
                  <p className="text-sm text-muted-foreground">
                    Valores mais baixos = respostas mais focadas e consistentes.
                    Valores mais altos = respostas mais criativas.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Tamanho Máximo de Resposta (tokens): {maxTokens}</Label>
                  <Slider
                    value={[maxTokens]}
                    onValueChange={(value) => setMaxTokens(value[0])}
                    min={100}
                    max={1000}
                    step={50}
                    className="w-full"
                  />
                  <p className="text-sm text-muted-foreground">
                    Controla o tamanho máximo das respostas da IA
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Prompt do Sistema</CardTitle>
              <CardDescription>
                Defina a personalidade e instruções base da IA. Este é o contexto inicial que a IA recebe.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                rows={12}
                className="font-mono text-sm"
                placeholder="You are a professional immigration assistant..."
              />
              <p className="text-sm text-muted-foreground mt-2">
                Este prompt será automaticamente complementado com informações do plano, serviços e contexto do cliente.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Instruções Importantes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>• <strong>Plano Small Business:</strong> IA não recomenda serviços, não informa valores e não agenda.</p>
              <p>• <strong>Planos Professional e Enterprise:</strong> IA recomenda serviços, informa valores e pode sugerir agendamentos.</p>
              <p>• A IA sempre sugere atendimento com especialista após sanar dúvidas.</p>
              <p>• Agentes podem ligar/desligar IA durante a conversa no painel de contato.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
