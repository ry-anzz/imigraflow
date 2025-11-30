import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Appointment } from "@/hooks/useAppointments";

interface AppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment: Appointment | null;
  onSave: (data: {
    scheduled_for: Date;
    service_type: string;
    notes: string;
  }) => void;
  isLoading?: boolean;
}

export function AppointmentDialog({
  open,
  onOpenChange,
  appointment,
  onSave,
  isLoading,
}: AppointmentDialogProps) {
  const [scheduledFor, setScheduledFor] = useState<Date>();
  const [serviceType, setServiceType] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (appointment) {
      setScheduledFor(new Date(appointment.scheduled_for));
      setServiceType(appointment.service_type || "");
      setNotes(appointment.notes || "");
    } else {
      setScheduledFor(undefined);
      setServiceType("");
      setNotes("");
    }
  }, [appointment]);

  const handleSave = () => {
    if (!scheduledFor) return;

    onSave({
      scheduled_for: scheduledFor,
      service_type: serviceType,
      notes: notes,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {appointment ? "Editar Agendamento" : "Novo Agendamento"}
          </DialogTitle>
          <DialogDescription>
            {appointment
              ? "Atualize as informações do agendamento"
              : "Crie um novo agendamento para o contato"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="scheduled_for">Data e Hora *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !scheduledFor && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {scheduledFor ? (
                    format(scheduledFor, "PPP 'às' HH:mm", { locale: ptBR })
                  ) : (
                    <span>Selecione data e hora</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={scheduledFor}
                  onSelect={setScheduledFor}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
                <div className="p-3 border-t">
                  <Label>Hora</Label>
                  <Input
                    type="time"
                    value={scheduledFor ? format(scheduledFor, "HH:mm") : ""}
                    onChange={(e) => {
                      if (!scheduledFor) return;
                      const [hours, minutes] = e.target.value.split(":");
                      const newDate = new Date(scheduledFor);
                      newDate.setHours(parseInt(hours));
                      newDate.setMinutes(parseInt(minutes));
                      setScheduledFor(newDate);
                    }}
                  />
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="service_type">Tipo de Serviço</Label>
            <Input
              id="service_type"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              placeholder="Ex: Consulta, Reunião, Atendimento"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Adicione observações sobre o agendamento"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!scheduledFor || isLoading}>
            {isLoading ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
