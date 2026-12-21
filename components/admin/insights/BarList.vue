<template>
  <div class="bg-white rounded-lg shadow p-5">
    <h3 class="font-semibold text-primary text-sm mb-3">{{ title }}</h3>
    <p v-if="!items.length" class="text-sm text-muted">Sem dados para os filtros atuais.</p>
    <ul v-else class="space-y-1">
      <li v-for="item in items" :key="item.key">
        <component
          :is="isClickable(item) ? 'button' : 'div'"
          :type="isClickable(item) ? 'button' : undefined"
          class="w-full text-left rounded-md px-2 py-1.5 -mx-2 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 items-center"
          :class="isClickable(item) ? 'hover:bg-surface cursor-pointer' : ''"
          :title="`${item.label}: ${item.total} (${percent(item.total)})${isClickable(item) ? ' · clique para filtrar' : ''}`"
          @click="isClickable(item) && $emit('select', item)"
        >
          <span class="text-sm text-text truncate">{{ item.label }}</span>
          <span class="text-sm tabular-nums text-text">
            {{ item.total.toLocaleString('pt-BR') }}
            <span class="text-xs text-muted ml-1">{{ percent(item.total) }}</span>
          </span>
          <span class="col-span-2 h-2 rounded-full bg-gray-100 overflow-hidden">
            <span class="block h-full rounded-full bg-primary" :style="{ width: `${(item.total / max) * 100}%` }" />
          </span>
        </component>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
export interface BarItem {
  key: string
  label: string
  total: number
}

const props = withDefaults(defineProps<{
  title: string
  items: BarItem[]
  clickable?: boolean
  /** Chaves que não podem virar filtro (ex.: "Não informado" em faixa etária). */
  disabledKeys?: string[]
}>(), { clickable: false, disabledKeys: () => [] })

defineEmits<{ select: [item: BarItem] }>()

const max = computed(() => Math.max(1, ...props.items.map(item => item.total)))
const sum = computed(() => props.items.reduce((acc, item) => acc + item.total, 0))

function percent(total: number) {
  if (!sum.value) return '0%'
  return `${((total / sum.value) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
}

function isClickable(item: BarItem) {
  return props.clickable && !props.disabledKeys.includes(item.key)
}
</script>
