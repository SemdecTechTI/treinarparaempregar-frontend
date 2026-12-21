<template>
  <span
    class="inline-flex items-center whitespace-nowrap shrink-0 text-xs font-medium px-2 py-1 rounded-full"
    :class="option?.class || 'bg-gray-100 text-gray-600'"
  >{{ option?.label || status }}</span>
</template>

<script setup lang="ts">
import { enrollmentStatusOption } from '~/utils/enrollmentStatus'

const props = defineProps<{ status: string }>()

const option = computed(() => enrollmentStatusOption(props.status))
</script>
