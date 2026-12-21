<template>
  <div>
    <AdminHeader title="Indicadores de qualificação">
      <AdminExportButton :filters="exportFilters" filename="inscricoes_filtradas" xlsx-label="Exportar lista XLSX" />
    </AdminHeader>

    <!-- Filtros -->
    <div class="bg-white rounded-lg shadow p-5 mb-6 space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label class="block">
          <span class="filter-label">Curso</span>
          <select v-model="filters.course_id" class="admin-select">
            <option value="">Todos os cursos</option>
            <option v-for="course in filteredCourses" :key="course.id" :value="String(course.id)">
              {{ course.title }}{{ course.internal_title ? ` (${course.internal_title})` : '' }}
            </option>
          </select>
        </label>
        <label class="block">
          <span class="filter-label">Trilha</span>
          <select v-model="filters.track" class="admin-select">
            <option value="">Todas as trilhas</option>
            <option v-for="track in options?.tracks || []" :key="track.slug" :value="track.slug">{{ track.name }}</option>
          </select>
        </label>
        <label class="block">
          <span class="filter-label">Parceiro</span>
          <select v-model="filters.partner_id" class="admin-select">
            <option value="">Todos os parceiros</option>
            <option v-for="partner in options?.partners || []" :key="partner.id" :value="String(partner.id)">{{ partner.name }}</option>
          </select>
        </label>
        <label class="block">
          <span class="filter-label">Sexo</span>
          <select v-model="filters.gender" class="admin-select">
            <option value="">Todos</option>
            <option v-for="value in options?.profile.gender || []" :key="value" :value="value">{{ value }}</option>
            <option value="__empty">Não informado</option>
          </select>
        </label>
        <label class="block">
          <span class="filter-label">Status da inscrição</span>
          <select v-model="filters.status" class="admin-select">
            <option value="">Todos</option>
            <option v-for="item in options?.statuses || []" :key="item.value" :value="item.value">{{ item.label }}</option>
          </select>
        </label>
        <label class="block">
          <span class="filter-label">Status de finalização</span>
          <select v-model="filters.completion_status" class="admin-select">
            <option value="">Todos</option>
            <option v-for="item in options?.completion_statuses || []" :key="item.value" :value="item.value">{{ item.label }}</option>
          </select>
        </label>
        <label class="block">
          <span class="filter-label">Inscritos de</span>
          <input v-model="filters.from" type="date" class="admin-select" />
        </label>
        <label class="block">
          <span class="filter-label">até</span>
          <input v-model="filters.to" type="date" class="admin-select" />
        </label>
      </div>

      <div v-show="showMore" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-gray-100">
        <label v-for="field in profileSelects" :key="field.key" class="block">
          <span class="filter-label">{{ field.label }}</span>
          <select v-model="filters[field.key]" class="admin-select">
            <option value="">Todos</option>
            <option v-for="value in field.options" :key="value" :value="value">{{ value }}</option>
            <option v-if="field.allowEmpty" value="__empty">Não informado</option>
          </select>
        </label>
        <label v-for="field in yesNoSelects" :key="field.key" class="block">
          <span class="filter-label">{{ field.label }}</span>
          <select v-model="filters[field.key]" class="admin-select">
            <option value="">Todos</option>
            <option value="sim">Sim</option>
            <option value="nao">Não</option>
          </select>
        </label>
        <div class="block">
          <span class="filter-label">Idade</span>
          <div class="flex items-center gap-2">
            <input v-model="filters.age_min" type="number" min="0" max="120" placeholder="de" class="admin-select" />
            <input v-model="filters.age_max" type="number" min="0" max="120" placeholder="até" class="admin-select" />
          </div>
        </div>
        <label class="block">
          <span class="filter-label">Bairro</span>
          <input v-model.lazy="filters.neighborhood" type="text" placeholder="Contém..." class="admin-select" />
        </label>
        <label class="block">
          <span class="filter-label">Modalidade</span>
          <select v-model="filters.modality" class="admin-select">
            <option value="">Todas</option>
            <option v-for="value in options?.modalities || []" :key="value" :value="value">{{ value }}</option>
          </select>
        </label>

        <template v-if="customFieldOptions.length">
          <p class="sm:col-span-2 lg:col-span-4 text-xs font-semibold uppercase tracking-wide text-muted pt-2">
            Perguntas do curso
          </p>
          <label v-for="field in customFieldOptions" :key="field.id" class="block">
            <span class="filter-label" :title="field.label">{{ field.label }}</span>
            <select v-model="customFilters[field.id]" class="admin-select">
              <option value="">Todas as respostas</option>
              <option v-for="value in field.options" :key="value" :value="value">{{ value }}</option>
            </select>
          </label>
        </template>
        <p v-else class="sm:col-span-2 lg:col-span-4 text-xs text-muted">
          Selecione um curso para filtrar também pelas perguntas específicas do formulário dele.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button type="button" class="text-sm font-medium text-accent hover:underline" @click="showMore = !showMore">
          {{ showMore ? 'Menos filtros' : 'Mais filtros (perfil e perguntas do formulário)' }}
        </button>
        <span class="flex-1" />
        <span
          v-for="chip in activeChips"
          :key="chip.key"
          class="inline-flex items-center gap-1 text-xs bg-surface text-primary border border-gray-200 rounded-full pl-2.5 pr-1 py-0.5"
        >
          {{ chip.label }}
          <button type="button" class="w-4 h-4 rounded-full hover:bg-gray-200 leading-none" :aria-label="`Remover filtro ${chip.label}`" @click="chip.clear()">×</button>
        </span>
        <button v-if="activeChips.length" type="button" class="text-xs text-muted hover:text-primary underline" @click="clearAll">
          Limpar filtros
        </button>
      </div>
    </div>

    <p v-if="loadError" class="bg-white rounded-lg shadow p-6 text-sm text-red-600 mb-6">{{ loadError }}</p>
    <PageLoading v-if="loading && !data" variant="detail" />

    <div v-if="data" class="space-y-6" :class="loading ? 'opacity-60 transition-opacity' : ''">
      <!-- Números principais -->
      <div class="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3">
        <div v-for="tile in tiles" :key="tile.label" class="bg-white rounded-lg shadow p-4">
          <p class="text-xs text-muted">{{ tile.label }}</p>
          <p class="text-2xl font-bold text-primary tabular-nums mt-1">{{ tile.value }}</p>
          <p v-if="tile.hint" class="text-[11px] text-muted mt-1 leading-snug">{{ tile.hint }}</p>
        </div>
      </div>

      <!-- Funil por curso -->
      <div class="bg-white rounded-lg shadow overflow-hidden">
        <div class="flex flex-wrap items-end justify-between gap-3 px-5 pt-5 pb-3">
          <div>
            <h2 class="text-base font-semibold text-primary">Vagas, matrículas e certificados</h2>
            <p class="text-xs text-muted mt-0.5">Certificados = alunos com finalização “Aprovado”.</p>
          </div>
          <div class="flex flex-wrap items-center gap-1 text-xs">
            <button
              v-for="tab in groupTabs"
              :key="tab.key"
              type="button"
              class="px-3 py-1.5 rounded-full border"
              :class="groupBy === tab.key ? 'bg-primary text-white border-primary' : 'border-gray-200 text-text hover:bg-surface'"
              @click="groupBy = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>
        </div>
        <div class="flex flex-wrap gap-4 px-5 pb-3 text-xs text-muted">
          <span v-for="item in completionLegend" :key="item.key" class="inline-flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-sm" :style="{ backgroundColor: item.color }" />{{ item.label }}
          </span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[980px] text-sm">
            <thead class="bg-gray-50 text-left text-xs text-muted">
              <tr>
                <th class="px-5 py-2.5 font-medium min-w-[260px]">{{ groupTabs.find(tab => tab.key === groupBy)?.label }}</th>
                <th class="px-3 py-2.5 font-medium text-right">Vagas</th>
                <th class="px-3 py-2.5 font-medium text-right">Inscritos</th>
                <th class="px-3 py-2.5 font-medium text-right">Matriculados</th>
                <th class="px-3 py-2.5 font-medium text-right">Aprovados</th>
                <th class="px-3 py-2.5 font-medium text-right">Reprovados</th>
                <th class="px-3 py-2.5 font-medium text-right">Evadidos</th>
                <th class="px-3 py-2.5 font-medium text-right">Cert./vagas</th>
                <th class="px-5 py-2.5 font-medium w-40">Finalização</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!groupRows.length" class="border-t">
                <td colspan="9" class="px-5 py-8 text-center text-muted">Nenhum curso para os filtros atuais.</td>
              </tr>
              <tr
                v-for="row in visibleGroupRows"
                :key="row.key"
                class="border-t hover:bg-gray-50 cursor-pointer"
                :title="`Filtrar por ${row.label}`"
                @click="applyGroupFilter(row)"
              >
                <td class="px-5 py-2.5">
                  <p class="font-medium text-text">{{ row.label }}</p>
                  <p v-if="row.sublabel" class="text-xs text-muted">{{ row.sublabel }}</p>
                </td>
                <td class="px-3 py-2.5 text-right tabular-nums">{{ fmt(row.vacancies) }}</td>
                <td class="px-3 py-2.5 text-right tabular-nums">{{ fmt(row.enrollments) }}</td>
                <td class="px-3 py-2.5 text-right tabular-nums">{{ fmt(row.matriculados) }}</td>
                <td class="px-3 py-2.5 text-right tabular-nums font-semibold text-primary">{{ fmt(row.aprovados) }}</td>
                <td class="px-3 py-2.5 text-right tabular-nums">{{ fmt(row.reprovados) }}</td>
                <td class="px-3 py-2.5 text-right tabular-nums">{{ fmt(row.evadidos) }}</td>
                <td class="px-3 py-2.5 text-right tabular-nums text-muted">{{ ratio(row.aprovados, row.vacancies) }}</td>
                <td class="px-5 py-2.5">
                  <AdminInsightsCompletionBar
                    :enrollments="row.enrollments"
                    :aprovados="row.aprovados"
                    :reprovados="row.reprovados"
                    :evadidos="row.evadidos"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="groupRows.length > 15" class="px-5 py-3 border-t text-center">
          <button type="button" class="text-sm text-accent font-medium hover:underline" @click="showAllGroups = !showAllGroups">
            {{ showAllGroups ? 'Mostrar menos' : `Mostrar todos (${groupRows.length})` }}
          </button>
        </div>
      </div>

      <!-- Situação e evolução -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <AdminInsightsBarList
          title="Status da inscrição"
          :items="data.by_status"
          clickable
          @select="item => setFilter('status', item.key)"
        />
        <AdminInsightsBarList
          title="Status de finalização"
          :items="data.by_completion"
          clickable
          @select="item => setFilter('completion_status', item.key)"
        />
        <div class="bg-white rounded-lg shadow p-5">
          <h3 class="font-semibold text-primary text-sm mb-3">Inscrições por mês</h3>
          <p v-if="!data.by_month.length" class="text-sm text-muted">Sem inscrições no período.</p>
          <div v-else class="flex items-end gap-1.5 h-40 pt-4">
            <div
              v-for="month in data.by_month"
              :key="month.key"
              class="flex-1 h-full flex flex-col justify-end items-center gap-1 group"
              :title="`${monthLabel(month.key)}: ${fmt(month.total)} inscrições`"
            >
              <span class="text-[10px] tabular-nums text-muted opacity-0 group-hover:opacity-100">{{ fmt(month.total) }}</span>
              <span
                class="w-full max-w-[28px] rounded-t bg-primary group-hover:bg-primary-light"
                :style="{ height: `${Math.max(2, (month.total / maxMonth) * 100)}%` }"
              />
              <span class="text-[10px] text-muted whitespace-nowrap">{{ monthLabel(month.key, true) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Perfil dos inscritos -->
      <div>
        <h2 class="text-base font-semibold text-primary mb-1">Perfil dos inscritos</h2>
        <p class="text-xs text-muted mb-3">Clique em uma barra para filtrar todo o painel por ela.</p>
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
          <AdminInsightsBarList
            v-for="block in profileBlocks"
            :key="block.key"
            :title="block.title"
            :items="data.profile[block.key] || []"
            :disabled-keys="block.key === 'age_range' ? ['__empty'] : []"
            clickable
            @select="item => applyProfileFilter(block.key, item.key)"
          />
        </div>
      </div>

      <!-- Perguntas do curso -->
      <div v-if="data.custom_fields.length">
        <h2 class="text-base font-semibold text-primary mb-3">Respostas das perguntas do curso</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
          <AdminInsightsBarList
            v-for="field in data.custom_fields"
            :key="field.id"
            :title="field.label"
            :items="field.items"
            :disabled-keys="['__empty']"
            clickable
            @select="item => { customFilters[field.id] = item.key }"
          />
        </div>
      </div>

      <!-- Lista -->
      <div class="bg-white rounded-lg shadow overflow-hidden">
        <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <h2 class="text-base font-semibold text-primary">Lista de inscritos</h2>
            <p class="text-xs text-muted">{{ fmt(list.total) }} inscrição(ões) com os filtros atuais.</p>
          </div>
          <AdminExportButton :filters="exportFilters" filename="inscricoes_filtradas" xlsx-label="Exportar lista XLSX" />
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 text-left text-xs text-muted">
              <tr>
                <th class="px-5 py-2.5 font-medium">Cidadão</th>
                <th class="px-3 py-2.5 font-medium">CPF</th>
                <th class="px-3 py-2.5 font-medium">Telefone</th>
                <th class="px-3 py-2.5 font-medium">Curso</th>
                <th class="px-3 py-2.5 font-medium">Inscrição</th>
                <th class="px-3 py-2.5 font-medium">Finalização</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!list.items.length" class="border-t">
                <td colspan="6" class="px-5 py-8 text-center text-muted">Nenhuma inscrição para os filtros atuais.</td>
              </tr>
              <tr v-for="item in list.items" :key="item.id" class="border-t hover:bg-gray-50">
                <td class="px-5 py-2.5">
                  <NuxtLink :to="`/admin/inscricoes/${item.id}`" class="font-medium text-text hover:text-accent">
                    {{ item.user?.name || '—' }}
                  </NuxtLink>
                </td>
                <td class="px-3 py-2.5 whitespace-nowrap">{{ item.user?.cpf || item.user?.profile?.cpf || '—' }}</td>
                <td class="px-3 py-2.5 whitespace-nowrap">{{ item.user?.phone || item.user?.profile?.phone || '—' }}</td>
                <td class="px-3 py-2.5">{{ item.enrollable?.title || '—' }}</td>
                <td class="px-3 py-2.5"><EnrollmentStatusBadge :status="item.status" /></td>
                <td class="px-3 py-2.5"><CompletionStatusBadge :status="item.completion_status" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <AdminPagination :meta="list" :disabled="list.loading" @change="loadList" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { COMPLETION_COLORS, COMPLETION_STATUS_OPTIONS } from '~/utils/enrollmentStatus'

definePageMeta({ layout: 'admin', middleware: 'admin', adminModule: 'enrollments' })

interface Item { key: string; label: string; total: number }
interface GroupRow {
  key: string
  label: string
  sublabel?: string
  vacancies: number
  enrollments: number
  matriculados: number
  aprovados: number
  reprovados: number
  evadidos: number
  filter: Record<string, string>
}
interface Insights {
  totals: Record<string, number | null>
  by_status: Item[]
  by_completion: Item[]
  by_course: any[]
  by_track: any[]
  by_partner: any[]
  by_month: { key: string; total: number }[]
  profile: Record<string, Item[]>
  custom_fields: { id: number; label: string; items: Item[] }[]
}
interface Options {
  courses: { id: number; title: string; internal_title?: string; track?: string; partner_id?: number }[]
  tracks: { slug: string; name: string }[]
  partners: { id: number; name: string }[]
  modalities: string[]
  statuses: { value: string; label: string }[]
  completion_statuses: { value: string; label: string }[]
  profile: Record<string, string[]>
  custom_fields: { id: number; label: string; options: string[] }[]
}

const FILTER_KEYS = [
  'course_id', 'track', 'partner_id', 'modality', 'status', 'completion_status', 'from', 'to',
  'gender', 'gender_identity', 'sexual_orientation', 'race', 'education', 'prefeitura_bairro', 'neighborhood',
  'has_disability', 'disability_type', 'registered_cadunico', 'receives_social_benefit', 'on_waiting_list',
  'age_min', 'age_max',
] as const
type FilterKey = typeof FILTER_KEYS[number]

const FILTER_LABELS: Record<FilterKey, string> = {
  course_id: 'Curso',
  track: 'Trilha',
  partner_id: 'Parceiro',
  modality: 'Modalidade',
  status: 'Status',
  completion_status: 'Finalização',
  from: 'De',
  to: 'Até',
  gender: 'Sexo',
  gender_identity: 'Identidade de gênero',
  sexual_orientation: 'Orientação sexual',
  race: 'Raça/cor',
  education: 'Escolaridade',
  prefeitura_bairro: 'Prefeitura-bairro',
  neighborhood: 'Bairro',
  has_disability: 'PcD',
  disability_type: 'Deficiência',
  registered_cadunico: 'CadÚnico',
  receives_social_benefit: 'Benefício social',
  on_waiting_list: 'Lista de reserva',
  age_min: 'Idade mín.',
  age_max: 'Idade máx.',
}

const route = useRoute()
const router = useRouter()

const filters = reactive<Record<FilterKey, string>>(
  Object.fromEntries(FILTER_KEYS.map(key => [key, String(route.query[key] ?? '')])) as Record<FilterKey, string>,
)
const customFilters = reactive<Record<string, string>>(readCustomFiltersFromQuery())

const options = ref<Options | null>(null)
const data = ref<Insights | null>(null)
const loading = ref(true)
const loadError = ref('')
const showMore = ref(FILTER_KEYS.slice(8).some(key => filters[key]) || Object.keys(customFilters).length > 0)
const groupBy = ref<'course' | 'track' | 'partner'>('course')
const showAllGroups = ref(false)
const list = reactive({ items: [] as any[], current_page: 1, last_page: 1, total: 0, loading: false })

const groupTabs = [
  { key: 'course' as const, label: 'Curso' },
  { key: 'track' as const, label: 'Trilha' },
  { key: 'partner' as const, label: 'Parceiro' },
]

const completionLegend = [
  ...COMPLETION_STATUS_OPTIONS.map(option => ({ key: option.value, label: option.label, color: COMPLETION_COLORS[option.value] })),
  { key: 'sem', label: 'Sem finalização', color: COMPLETION_COLORS.sem },
]

const profileSelects = computed(() => {
  const profile = options.value?.profile || {}
  return [
    { key: 'gender_identity' as FilterKey, label: 'Identidade de gênero', options: profile.gender_identity || [], allowEmpty: true },
    { key: 'sexual_orientation' as FilterKey, label: 'Orientação sexual', options: profile.sexual_orientation || [], allowEmpty: true },
    { key: 'race' as FilterKey, label: 'Raça/cor', options: profile.race || [], allowEmpty: true },
    { key: 'education' as FilterKey, label: 'Escolaridade', options: profile.education || [], allowEmpty: true },
    { key: 'prefeitura_bairro' as FilterKey, label: 'Prefeitura-bairro', options: profile.prefeitura_bairro || [], allowEmpty: true },
    { key: 'disability_type' as FilterKey, label: 'Tipo de deficiência', options: profile.disability_type || [], allowEmpty: false },
  ]
})

const yesNoSelects = [
  { key: 'has_disability' as FilterKey, label: 'Pessoa com deficiência' },
  { key: 'registered_cadunico' as FilterKey, label: 'Cadastrado no CadÚnico' },
  { key: 'receives_social_benefit' as FilterKey, label: 'Recebe benefício social' },
  { key: 'on_waiting_list' as FilterKey, label: 'Lista de reserva' },
]

const profileBlocks = [
  { key: 'gender', title: 'Sexo' },
  { key: 'gender_identity', title: 'Identidade de gênero' },
  { key: 'race', title: 'Raça/cor' },
  { key: 'age_range', title: 'Faixa etária' },
  { key: 'education', title: 'Escolaridade' },
  { key: 'sexual_orientation', title: 'Orientação sexual' },
  { key: 'prefeitura_bairro', title: 'Prefeitura-bairro' },
  { key: 'has_disability', title: 'Pessoa com deficiência' },
  { key: 'disability_type', title: 'Tipo de deficiência' },
  { key: 'registered_cadunico', title: 'Cadastrado no CadÚnico' },
  { key: 'receives_social_benefit', title: 'Recebe benefício social' },
]

// Mantém o seletor de curso coerente com trilha/parceiro escolhidos
const filteredCourses = computed(() =>
  (options.value?.courses || []).filter(course =>
    (!filters.track || course.track === filters.track)
    && (!filters.partner_id || String(course.partner_id) === filters.partner_id),
  ),
)

const customFieldOptions = computed(() => (filters.course_id ? options.value?.custom_fields || [] : []))

const queryParams = computed(() => {
  const params: Record<string, string> = {}
  for (const key of FILTER_KEYS) {
    if (filters[key] !== '') params[key] = filters[key]
  }
  if (filters.course_id) {
    for (const [id, value] of Object.entries(customFilters)) {
      if (value) params[`cf[${id}]`] = value
    }
  }
  return params
})

const exportFilters = computed(() => ({ ...queryParams.value }))

const activeChips = computed(() => {
  const chips: { key: string; label: string; clear: () => void }[] = []
  for (const key of FILTER_KEYS) {
    if (!filters[key]) continue
    chips.push({ key, label: `${FILTER_LABELS[key]}: ${filterValueLabel(key, filters[key])}`, clear: () => { filters[key] = '' } })
  }
  for (const field of customFieldOptions.value) {
    const value = customFilters[field.id]
    if (value) chips.push({ key: `cf-${field.id}`, label: `${field.label}: ${value}`, clear: () => { customFilters[field.id] = '' } })
  }
  return chips
})

const tiles = computed(() => {
  const t = data.value?.totals || {}
  return [
    { label: 'Vagas ofertadas', value: fmt(t.vacancies), hint: `${fmt(t.courses)} curso(s)` },
    { label: 'Inscrições', value: fmt(t.enrollments), hint: `${fmt(t.citizens)} cidadão(s) único(s)` },
    { label: 'Matriculados', value: fmt(t.matriculados), hint: `${fmt(t.waiting_list)} em lista de reserva` },
    { label: 'Certificados', value: fmt(t.aprovados), hint: t.certificates_per_vacancy != null ? `${pct(t.certificates_per_vacancy)} das vagas` : 'Aprovados' },
    { label: 'Reprovados', value: fmt(t.reprovados) },
    { label: 'Evadidos', value: fmt(t.evadidos), hint: t.dropout_rate != null ? `${pct(t.dropout_rate)} dos finalizados` : undefined },
    { label: 'Taxa de aprovação', value: t.approval_rate != null ? pct(t.approval_rate) : '—', hint: 'Aprovados ÷ finalizados' },
    { label: 'Sem finalização', value: fmt(t.sem_finalizacao) },
  ]
})

const groupRows = computed<GroupRow[]>(() => {
  if (!data.value) return []
  if (groupBy.value === 'course') {
    return data.value.by_course.map(row => ({
      ...row,
      key: String(row.id),
      label: row.title,
      sublabel: [row.internal_title, row.partner, row.track].filter(Boolean).join(' · '),
      filter: { course_id: String(row.id) },
    }))
  }
  const source = groupBy.value === 'track' ? data.value.by_track : data.value.by_partner
  const param = groupBy.value === 'track' ? 'track' : 'partner_id'
  return source.map(row => ({
    ...row,
    sublabel: `${fmt(row.courses)} curso(s)`,
    filter: row.key && row.key !== '0' ? { [param]: row.key } : {},
  }))
})

const visibleGroupRows = computed(() => (showAllGroups.value ? groupRows.value : groupRows.value.slice(0, 15)))
const maxMonth = computed(() => Math.max(1, ...(data.value?.by_month || []).map(month => month.total)))

function readCustomFiltersFromQuery() {
  const result: Record<string, string> = {}
  for (const [key, value] of Object.entries(route.query)) {
    const match = key.match(/^cf\[(\d+)\]$/)
    if (match && value) result[match[1]] = String(value)
  }
  return result
}

function filterValueLabel(key: FilterKey, value: string) {
  if (value === '__empty') return 'Não informado'
  if (key === 'course_id') return options.value?.courses.find(c => String(c.id) === value)?.title || value
  if (key === 'track') return options.value?.tracks.find(t => t.slug === value)?.name || value
  if (key === 'partner_id') return options.value?.partners.find(p => String(p.id) === value)?.name || value
  if (key === 'status') return options.value?.statuses.find(s => s.value === value)?.label || value
  if (key === 'completion_status') return options.value?.completion_statuses.find(s => s.value === value)?.label || value
  if (['has_disability', 'registered_cadunico', 'receives_social_benefit', 'on_waiting_list'].includes(key)) {
    return value === 'sim' ? 'Sim' : 'Não'
  }
  if (key === 'from' || key === 'to') return value.split('-').reverse().join('/')
  return value
}

function fmt(value?: number | null) {
  return Number(value || 0).toLocaleString('pt-BR')
}

function pct(value?: number | null) {
  return `${Number(value || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
}

function ratio(part: number, whole: number) {
  return whole > 0 ? pct((part / whole) * 100) : '—'
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
function monthLabel(key: string, short = false) {
  const [year, month] = key.split('-')
  const name = MONTHS[Number(month) - 1] || month
  return short ? name : `${name}/${year}`
}

function setFilter(key: FilterKey, value: string) {
  filters[key] = filters[key] === value ? '' : value
}

function applyProfileFilter(block: string, key: string) {
  if (block === 'age_range') {
    const [min, max] = key.split('-')
    filters.age_min = min || ''
    filters.age_max = max || ''
    return
  }
  if (['has_disability', 'registered_cadunico', 'receives_social_benefit'].includes(block)) {
    if (key === '__empty') return
    setFilter(block as FilterKey, key === 'Sim' ? 'sim' : 'nao')
    return
  }
  setFilter(block as FilterKey, key)
  if (block !== 'gender') showMore.value = true
}

function applyGroupFilter(row: GroupRow) {
  Object.assign(filters, row.filter)
  if (groupBy.value === 'track') groupBy.value = 'course'
  if (groupBy.value === 'partner') groupBy.value = 'course'
}

function clearAll() {
  for (const key of FILTER_KEYS) filters[key] = ''
  for (const key of Object.keys(customFilters)) delete customFilters[key]
}

function toSearch(extra: Record<string, string> = {}) {
  return new URLSearchParams({ ...queryParams.value, ...extra }).toString()
}

async function loadOptions() {
  const params = filters.course_id ? `?course_id=${filters.course_id}` : ''
  options.value = await useApi<Options>(`/admin/enrollments/insights/options${params}`)
}

let requestId = 0
async function loadInsights() {
  const current = ++requestId
  loading.value = true
  loadError.value = ''
  try {
    const result = await useApi<Insights>(`/admin/enrollments/insights?${toSearch()}`)
    if (current === requestId) data.value = result
  } catch (e: any) {
    if (current === requestId) loadError.value = e?.data?.message || 'Erro ao carregar indicadores.'
  } finally {
    if (current === requestId) loading.value = false
  }
}

async function loadList(page = 1) {
  list.loading = true
  try {
    const result = await useApi<any>(`/admin/enrollments?${toSearch({ page: String(page) })}`)
    list.items = result.data || []
    list.current_page = result.current_page ?? 1
    list.last_page = result.last_page ?? 1
    list.total = result.total ?? list.items.length
  } catch {
    list.items = []
  } finally {
    list.loading = false
  }
}

function refresh() {
  router.replace({ query: queryParams.value })
  loadInsights()
  loadList(1)
}

watch(() => filters.course_id, async (courseId, previous) => {
  if (courseId === previous) return
  for (const key of Object.keys(customFilters)) delete customFilters[key]
  await loadOptions()
})

let debounce: ReturnType<typeof setTimeout> | undefined
watch(queryParams, () => {
  clearTimeout(debounce)
  debounce = setTimeout(refresh, 250)
}, { deep: true })

onMounted(async () => {
  try {
    await loadOptions()
  } catch {
    loadError.value = 'Erro ao carregar as opções de filtro.'
  }
  loadInsights()
  loadList(1)
})
</script>

<style scoped>
.filter-label {
  @apply block text-xs text-muted mb-1 truncate;
}
.admin-select {
  @apply w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10;
}
</style>
