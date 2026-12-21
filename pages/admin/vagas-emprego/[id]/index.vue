<template>
  <div>
    <AdminHeader :title="vacancy?.job_title || 'Detalhe da vaga'">
      <AdminActionButton to="/admin/vagas-emprego" label="Voltar" variant="outline" size="md" />
    </AdminHeader>

    <p v-if="loadError" class="text-red-600 text-sm mb-4">{{ loadError }}</p>
    <PageLoading v-else-if="!vacancy" variant="detail" />

    <div v-if="vacancy" class="space-y-6">
      <div class="bg-white rounded-lg shadow p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="text-sm text-muted">Status interno</p>
          <div class="mt-1"><JobVacancyStatusBadge :status="vacancy.status" /></div>
          <p v-if="vacancy.company" class="text-sm mt-3">
            Empresa:
            <NuxtLink :to="`/admin/empresas/${vacancy.company_id}`" class="text-accent font-medium hover:underline">
              {{ vacancy.company.legal_name }}
            </NuxtLink>
          </p>
        </div>
        <div class="flex flex-wrap gap-2 max-w-xl w-full sm:w-auto">
          <select v-model="statusForm.status" class="input-modern">
            <option value="pending">Pendente</option>
            <option value="approved">Aprovado</option>
            <option value="rejected">Recusado</option>
          </select>
          <input v-model="statusForm.status_note" class="input-modern flex-1 min-w-[180px]" placeholder="Nota interna (opcional)" />
          <AdminActionButton label="Atualizar status" variant="primary" size="md" :disabled="savingStatus" @click="saveStatus" />
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6 text-sm">
        <h2 class="font-semibold text-primary text-base mb-5">Dados da vaga</h2>
        <div class="divide-y divide-gray-100">
          <section
            v-for="section in detailSections"
            :key="section.title"
            class="py-5 first:pt-0 last:pb-0 grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-x-8 gap-y-3"
          >
            <h3 class="text-xs font-semibold uppercase tracking-wide text-muted">{{ section.title }}</h3>
            <dl :class="section.stacked ? 'space-y-4' : 'grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4'">
              <div v-for="item in section.items" :key="item.label" :class="item.full && !section.stacked ? 'md:col-span-2' : ''">
                <dt class="text-xs text-muted mb-0.5">{{ item.label }}</dt>
                <dd v-if="item.tags" class="flex flex-wrap gap-1.5">
                  <span
                    v-for="tag in item.tags"
                    :key="tag"
                    class="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-surface text-primary border border-gray-200"
                  >{{ tag }}</span>
                  <span v-if="!item.tags.length" class="text-text">—</span>
                </dd>
                <dd v-else class="text-text whitespace-pre-wrap">{{ item.value }}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <div class="flex justify-end">
        <AdminActionButton label="Remover vaga" variant="danger" size="md" @click="remove" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { pwdAcceptanceLabel, type JobVacancy } from '~/types/company-job-vacancy'
import { formatDate } from '~/utils/datetime'

definePageMeta({ layout: 'admin', middleware: 'admin', adminModule: 'job_vacancies' })

const route = useRoute()
const id = computed(() => Number(route.params.id))
const vacancy = ref<JobVacancy | null>(null)
const loadError = ref('')
const savingStatus = ref(false)
const dialog = useDialog()
const statusForm = reactive({ status: 'pending', status_note: '' })

type DetailItem = { label: string; value?: string; tags?: string[]; full?: boolean }
type DetailSection = { title: string; items: DetailItem[]; stacked?: boolean }

const detailSections = computed<DetailSection[]>(() => {
  const v = vacancy.value
  if (!v) return []

  const pwdItems: DetailItem[] = [{ label: 'Aceita pessoas com deficiência?', value: pwdAcceptanceLabel(v.accepts_pwd) }]
  if (v.accepts_pwd === 'sim') {
    pwdItems.push({ label: 'Tipos de deficiência aceitos', tags: v.disability_types || [] })
  }
  if (v.accepts_pwd === 'nao' || v.pwd_justification) {
    pwdItems.push({ label: 'Justificativa', value: v.pwd_justification || '—' })
  }

  return [
    {
      title: 'Vaga',
      items: [
        { label: 'Função', value: v.job_title },
        { label: 'Quantidade', value: String(v.openings_count) },
        { label: 'Tipo', value: v.vacancy_type },
        { label: 'Salário', value: v.salary || 'A combinar' },
        { label: 'Horário', value: v.work_schedule },
        { label: 'Dias', value: v.work_days },
        { label: 'Atividades', value: v.activities, full: true },
      ],
    },
    {
      title: 'Requisitos',
      items: [
        { label: 'Escolaridade', value: v.education_level },
        { label: 'Curso', value: v.course_requirement },
        { label: 'Experiência', value: v.experience_time || 'Não exige' },
        { label: 'Habilitação', value: v.driver_license || '—' },
        { label: 'Veículo próprio', value: v.vehicle_required == null ? '—' : (v.vehicle_required ? 'Sim' : 'Não') },
        { label: 'Comprovação de experiência', tags: v.proof_types || [] },
        { label: 'Habilidades', value: v.skills || '—', full: true },
        { label: 'Perfil comportamental', value: v.behavioral_profile || '—', full: true },
      ],
    },
    {
      title: 'Benefícios',
      items: [
        { label: 'Benefícios', tags: v.benefits || [], full: true },
        { label: 'Outros benefícios', value: v.other_benefits || '—', full: true },
      ],
    },
    { title: 'Inclusão (PCD)', stacked: true, items: pwdItems },
    {
      title: 'Seleção',
      items: [
        { label: 'Data', value: formatDate(v.selection_date) || '—' },
        { label: 'Horário', value: v.selection_time },
        { label: 'Endereço', value: v.selection_address, full: true },
        { label: 'Responsável', value: v.selection_contact, full: true },
      ],
    },
    {
      title: 'Observações',
      stacked: true,
      items: [
        { label: 'Observações da empresa', value: v.notes || '—' },
        { label: 'Nota interna', value: v.status_note || '—' },
      ],
    },
  ]
})

async function load() {
  try {
    vacancy.value = await useApi<JobVacancy>(`/admin/job-vacancies/${id.value}`)
    statusForm.status = vacancy.value.status
    statusForm.status_note = vacancy.value.status_note || ''
  } catch (e: any) {
    loadError.value = e?.data?.message || 'Erro ao carregar vaga.'
  }
}

async function saveStatus() {
  savingStatus.value = true
  try {
    vacancy.value = await useApi<JobVacancy>(`/admin/job-vacancies/${id.value}/status`, {
      method: 'PUT',
      body: { ...statusForm },
    })
    await dialog.toastSuccess('Status atualizado.')
  } catch (e: any) {
    await dialog.toastError(e?.data?.message || 'Erro ao atualizar status.')
  } finally {
    savingStatus.value = false
  }
}

async function remove() {
  if (!await dialog.confirm('Remover esta vaga?', { title: 'Remover', confirmText: 'Remover', danger: true })) return
  try {
    await useApi(`/admin/job-vacancies/${id.value}`, { method: 'DELETE' })
    await navigateTo('/admin/vagas-emprego')
  } catch (e: any) {
    await dialog.toastError(e?.data?.message || 'Erro ao remover.')
  }
}

onMounted(load)
</script>
