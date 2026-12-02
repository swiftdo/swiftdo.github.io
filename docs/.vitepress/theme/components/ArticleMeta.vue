<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { tagSlug } from '../../tag-slug'

const { frontmatter, page } = useData()

const isArticle = computed(() => /^article\/[^/]+\/index\.md$/.test(page.value.relativePath ?? ''))

const date = computed(() => {
  const value = frontmatter.value.date ?? frontmatter.value.createTime
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? '' : value.toISOString().slice(0, 10)
  const text = String(value ?? '').trim()
  return /^\d{4}[/-]\d{1,2}[/-]\d{1,2}/.test(text) ? text.replace(/\//g, '-').slice(0, 10) : text
})

const tags = computed(() =>
  Array.isArray(frontmatter.value.tags)
    ? frontmatter.value.tags.map(String).filter(Boolean)
    : [],
)

const tagLinks = computed(() =>
  tags.value.map((tag) => {
    const slug = tagSlug(tag)
    return {
      tag,
      href: slug ? `/tag/#${encodeURIComponent(slug)}` : '/tag/',
    }
  }),
)

const show = computed(() => isArticle.value && (!!date.value || tags.value.length > 0))
</script>

<template>
  <div v-if="show" class="article-meta">
    <time v-if="date" :datetime="date">{{ date }}</time>
    <span v-if="date && tags.length" class="article-meta__sep" aria-hidden="true">·</span>
    <ul v-if="tags.length" class="article-meta__tags">
      <li v-for="link in tagLinks" :key="link.tag">
        <a
          class="article-meta__tag"
          :href="link.href"
          target="_self"
        >{{ link.tag }}</a>
      </li>
    </ul>
  </div>
</template>
