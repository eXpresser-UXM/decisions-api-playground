import assert from 'node:assert/strict'
import { extname } from 'node:path'
import { registerHooks } from 'node:module'
import test from 'node:test'

// The sample catalog uses the same extensionless imports as the application.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.endsWith('.ts') && specifier.startsWith('.') && !extname(specifier)) {
      return nextResolve(specifier + '.ts', context)
    }
    return nextResolve(specifier, context)
  },
})

const { SAMPLE_GROUPS } = await import('../lib/samples.ts')
const japanese = SAMPLE_GROUPS.filter((group) => group.language === 'ja')
const english = SAMPLE_GROUPS.filter((group) => group.language === 'en')

const localizedChoices = new Set([
  'prefectures', 'prefecture-regions', 'book-genres', 'book-genres-hierarchy',
  'guess-japanese-food', 'guess-japanese-food-by-root',
])

function schema(group) {
  return group.questions.map((question) => ({
    name: question.name,
    kind: question.kind,
    image: Boolean(question.image),
    criteria: question.kind === 'choice'
      ? localizedChoices.has(group.id) ? question.options.length : question.options.map((option) => option.value)
      : question.kind === 'score' ? question.levels.length : [Boolean(question.whenTrue), Boolean(question.whenFalse)],
  }))
}

test('Japanese and English show the same sample groups, case counts, and question structure', () => {
  assert(japanese.length > 0)
  for (const groups of [japanese, english]) {
    assert.equal(new Set(groups.map((group) => group.id)).size, groups.length, 'unique group IDs per language')
  }
  assert.deepEqual(english.map((group) => group.id), japanese.map((group) => group.id), 'group order')

  for (const [index, ja] of japanese.entries()) {
    const en = english[index]
    assert.equal(en.purpose, ja.purpose, ja.id + ' purpose')
    assert.equal(Boolean(en.textOnly), Boolean(ja.textOnly), ja.id + ' input mode')
    assert.equal(en.source?.url, ja.source?.url, ja.id + ' source')
    assert.equal(en.samples.length, ja.samples.length, ja.id + ' case count')
    assert.deepEqual(en.samples.map((sample) => Boolean(sample.label)), ja.samples.map((sample) => Boolean(sample.label)), ja.id + ' case label layout')
    assert.deepEqual(schema(en), schema(ja), ja.id + ' questions')
    assert.equal(en.choiceBranches?.selector, ja.choiceBranches?.selector, ja.id + ' branch selector')
    assert.deepEqual(Object.values(en.choiceBranches?.byChoice ?? {}), Object.values(ja.choiceBranches?.byChoice ?? {}), ja.id + ' branch paths')
  }
  const count = japanese.reduce((total, group) => total + group.samples.length, 0)
  console.log(`${japanese.length} groups and ${count} sample inputs in each language.`)
})
