<script setup lang="ts">
const title = 'Project cost simulator'
const description = 'Compare two fictional bids. See how the probability of a cost overrun changes expected spending and delivery time.'
useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
useSchemaOrg([
  defineWebPage({ name: title, description }),
  defineBreadcrumb({ itemListElement: [{ name: 'Home', item: '/' }, { name: 'Policy lab', item: '/lab' }] }),
])
</script>

<template>
  <section class="wrap page max-w-[960px]">
    <p class="eyebrow">Policy lab / Public procurement</p>
    <h1 class="page-title">{{ title }}</h1>
    <p class="lead mb-8">{{ description }}</p>
    <ProjectScenario />
    <div class="notice">
      <h2 class="font-bold mb-2">Where would the probability come from?</h2>
      <p>For a real estimate, compare completed projects with similar scale, scope and constraints. Test the model on projects it has never seen and publish its errors. The slider here is your assumption. It gives no estimate for Stuttgart 21 or any other real project.</p>
      <a :href="repositoryUrl + '/issues/5'" class="underlink inline-block mt-3">Follow the feasibility study on GitHub <ArrowOut /></a>
    </div>
  </section>
</template>
