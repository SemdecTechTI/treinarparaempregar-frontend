<template>
  <div
    class="flex h-2.5 w-full min-w-[120px] rounded-full overflow-hidden bg-gray-100 gap-[2px]"
    :title="tooltip"
  >
    <span
      v-for="segment in segments"
      :key="segment.key"
      class="h-full first:rounded-l-full last:rounded-r-full"
      :style="{ width: `${segment.width}%`, backgroundColor: segment.color }"
    />
  </div>
</template>

<script setup lang="ts">
import { COMPLETION_COLORS } from '~/utils/enrollmentStatus'

const props = defineProps<{
  enrollments: number
  aprovados: number
  reprovados: number
  evadidos: number
}>()

const segments = computed(() => {
  const total = Math.max(1, props.enrollments)
  const pending = Math.max(0, props.enrollments - props.aprovados - props.reprovados - props.evadidos)
  return [
    { key: 'aprovado', value: props.aprovados, color: COMPLETION_COLORS.aprovado },
    { key: 'reprovado', value: props.reprovados, color: COMPLETION_COLORS.reprovado },
    { key: 'evadido', value: props.evadidos, color: COMPLETION_COLORS.evadido },
    { key: 'sem', value: pending, color: COMPLETION_COLORS.sem },
  ]
    .filter(segment => segment.value > 0)
    .map(segment => ({ ...segment, width: (segment.value / total) * 100 }))
})

const tooltip = computed(() =>
  `Aprovados: ${props.aprovados} · Reprovados: ${props.reprovados} · Evadidos: ${props.evadidos} · Sem finalização: ${Math.max(0, props.enrollments - props.aprovados - props.reprovados - props.evadidos)}`,
)
</script>
