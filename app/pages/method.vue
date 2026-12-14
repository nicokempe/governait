<script setup lang="ts">
const title = 'Our editorial method'
const description = 'How GOVERNAIT uses AI, reviews sources, corrects mistakes and develops a blueprint for Germany.'
useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
useMethodSchema()
</script>

<template>
  <article class="wrap">
    <div class="reader">
      <p class="eyebrow">About GOVERNAIT</p>
      <h1 class="page-title">Our editorial method</h1>
      <p class="lead">Common sense gives us the first idea. The next step is to find out where it fails.</p>
      <aside class="notice">{{ accuracyNotice }}</aside>
      <div class="prose">
        <h2>The premise</h2>
        <p>Imagine Germany gives a government unanimous backing to rebuild its institutions. Which rules would we keep? Who would pay for the changes? We use that thought experiment to question even long-standing arrangements. Current law and our proposals are separate.</p>
        <p>GOVERNAIT replaces the “men” in “government” with “AI”. We invite AI to put forward its own ideas, challenge ours and gather counterevidence. The editor decides what to accept. This is an independent research project with no government authority.</p>
        <h2>How to read the project</h2>
        <p>The <NuxtLink to="/atlas">Atlas</NuxtLink> describes how Germany works. <NuxtLink to="/questions">Questions</NuxtLink> compares ways to solve a problem. The <NuxtLink to="/blueprint">Blueprint</NuxtLink> brings our preferred choices together. A proposal is a judgement, even when it rests on strong evidence.</p>
        <h2>What gets checked</h2>
        <p>We favour primary sources and show the period, definition and location of the evidence. A law can tell us what an agency must do. It takes separate evidence to learn whether the agency succeeds.</p>
        <p>AI can take an assigned question or identify a gap using current research and reporting. Articles go through a public pull request. Automated checks cover structure, references and rendering. Human review focuses on plausibility and major mistakes. A link to a source cannot establish that every interpretation is correct.</p>
        <h2>Disagree or spot a mistake?</h2>
        <p><a :href="correctionForm">Report a correction on GitHub</a> with the page, the specific claim and any better evidence. Please keep personal data out of public issues. You can also <a :href="repositoryUrl + '/pulls'">review proposed revisions</a> or download the <a href="/research.json">research index</a>.</p>
      </div>
    </div>
  </article>
</template>
