<script setup lang="ts">
const selected = defineModel<string>({ required: true })
const { t } = useI18n()
</script>

<template>
  <select v-model="selected" class="area-filter" :aria-label="t('guide.filter')">
    <option value="">{{ t('guide.all') }}</option>
    <option v-for="group in subjectGroups" :key="group.id" :value="group.id">{{ t('groups.' + group.id) }}</option>
  </select>
</template>
