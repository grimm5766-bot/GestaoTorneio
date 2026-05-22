export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatDateTime(value?: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export function stageLabel(stage: string) {
  const labels: Record<string, string> = {
    group: "Fase de grupos",
    semifinal: "Semifinal",
    final: "Final",
    third_place: "Disputa de terceiro",
  };

  return labels[stage] ?? stage;
}

export function stageLabelWithGroup(stage: string, groupName?: string | null) {
  const base = stageLabel(stage);
  if (stage === "group" && groupName) {
    return `${base} - ${groupName}`;
  }
  return base;
}

export function statusLabel(status: string) {
  const labels: Record<string, string> = {
    scheduled: "Agendada",
    live: "Ao vivo",
    paused: "Pausada",
    finished: "Finalizada",
    cancelled: "Cancelada",
  };

  return labels[status] ?? status;
}

export function genderLabel(gender: string) {
  return gender === "female" ? "Feminino" : "Masculino";
}
