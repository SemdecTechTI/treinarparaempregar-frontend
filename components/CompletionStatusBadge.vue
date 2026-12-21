<template>
  <span
    v-if="option"
    class="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold"
    :class="option.class"
    title="Status de finalização do curso"
  >{{ prefix }}{{ option.label }}</span>
  <span v-else class="text-muted">—</span>
</template>

<script setup lang="ts">
import { completionStatusOption } from '~/utils/enrollmentStatus'

const props = withDefaults(defineProps<{ status?: string | null; prefix?: string }>(), { prefix: '' })

const option = computed(() => completionStatusOption(props.status))
</script>
