export interface StatusOption {
  value: string
  label: string
  class: string
}

export const ENROLLMENT_STATUS_OPTIONS: StatusOption[] = [
  { value: 'pendente', label: 'Pendente', class: 'bg-yellow-100 text-yellow-800' },
  { value: 'em_analise', label: 'Em análise', class: 'bg-blue-100 text-blue-800' },
  { value: 'repassado_parceiro', label: 'Repassado ao parceiro', class: 'bg-indigo-100 text-indigo-800' },
  { value: 'confirmado_parceiro', label: 'Confirmado', class: 'bg-green-100 text-green-800' },
  { value: 'matriculado', label: 'Matriculado', class: 'bg-teal-100 text-teal-800' },
  { value: 'em_andamento', label: 'Em andamento', class: 'bg-cyan-100 text-cyan-800' },
  { value: 'concluido', label: 'Concluído', class: 'bg-green-100 text-green-800' },
  { value: 'recusado', label: 'Recusado', class: 'bg-red-100 text-red-800' },
  { value: 'cancelado', label: 'Cancelado', class: 'bg-gray-100 text-gray-600' },
  { value: 'desistente', label: 'Desistente', class: 'bg-gray-100 text-gray-600' },
]

/** Status de finalização do curso (preenchido pelo parceiro na planilha). */
export const COMPLETION_STATUS_OPTIONS: StatusOption[] = [
  { value: 'aprovado', label: 'Aprovado', class: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  { value: 'reprovado', label: 'Reprovado', class: 'bg-orange-50 text-orange-700 border border-orange-200' },
  { value: 'evadido', label: 'Evadido', class: 'bg-red-50 text-red-700 border border-red-200' },
]

export function enrollmentStatusOption(value?: string | null) {
  return ENROLLMENT_STATUS_OPTIONS.find(option => option.value === value)
}

export function completionStatusOption(value?: string | null) {
  return COMPLETION_STATUS_OPTIONS.find(option => option.value === value)
}

/** Cores da barra de finalização nos indicadores (paleta categórica validada + cinza neutro). */
export const COMPLETION_COLORS: Record<string, string> = {
  aprovado: '#257de0',
  reprovado: '#f47230',
  evadido: '#00b894',
  sem: '#d1d5db',
}
