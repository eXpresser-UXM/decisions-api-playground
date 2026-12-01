// Questions の入力チェック（編集ダイアログと JSON 編集で共通）
import { DEFAULT_LOCALE, translate, type Locale } from './i18n'
import type { Question } from './types'

// 件数の上限は Jev のドキュメントによる（Choice は最大255、Score は2〜10段階。https://docs.typesafe.ai/api）
const MAX_CHOICES = 255
const MAX_LEVELS = 10
// 名前の形式はこのアプリの決まり（両 API のドキュメントに制約の記載はないが、JSON のキーとして扱いやすい形にそろえる）
const NAME_PATTERN = /^[A-Za-z][A-Za-z0-9_]*$/

/** 1問分の中身をチェックする。otherNames はこの問い以外の名前（重複チェック用） */
export function validateQuestion(q: Question, otherNames: string[], locale: Locale = DEFAULT_LOCALE): string[] {
  const errors: string[] = []
  const name = q.name.trim()
  if (!name) errors.push(translate(locale, 'nameRequired'))
  else if (!NAME_PATTERN.test(name)) errors.push(translate(locale, 'namePattern'))
  else if (otherNames.includes(name)) errors.push(translate(locale, 'duplicateName', { name }))
  if (!q.instructions.trim()) errors.push(translate(locale, 'instructionsRequired'))
  if (q.kind === 'choice' || q.kind === 'score') {
    const keys = q.kind === 'choice' ? q.options.map((o) => o.value.trim()) : q.levels.map((l) => l.label.trim())
    const what = q.kind === 'choice' ? translate(locale, 'choiceValues') : translate(locale, 'levelNames')
    const max = q.kind === 'choice' ? MAX_CHOICES : MAX_LEVELS
    if (keys.length < 2) errors.push(translate(locale, 'minRows', { what }))
    if (keys.length > max) errors.push(translate(locale, 'maxRows', { what, count: max }))
    if (keys.some((k) => !k)) errors.push(translate(locale, 'emptyRows', { what }))
    const filled = keys.filter(Boolean)
    if (q.kind === 'choice' && new Set(filled).size !== filled.length) errors.push(translate(locale, 'duplicateChoices'))
  }
  return errors
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const optStr = (v: unknown) => v === undefined || typeof v === 'string'

/** JSON の1要素を Question に変換する。形が違えばエラーの一覧を返す */
function toQuestion(v: unknown, locale: Locale): Question | string[] {
  if (!isObj(v)) return [translate(locale, 'jsonObject')]
  const errors: string[] = []
  if (typeof v.name !== 'string') errors.push(translate(locale, 'jsonName'))
  if (typeof v.instructions !== 'string') errors.push(translate(locale, 'jsonInstructions'))
  if (v.image !== undefined && typeof v.image !== 'boolean') errors.push(translate(locale, 'jsonImage'))
  const base = {
    name: String(v.name ?? '').trim(),
    instructions: String(v.instructions ?? '').trim(),
    ...(v.image === true ? { image: true } : {}),
  }
  switch (v.kind) {
    case 'choice': {
      const options = v.options
      if (!Array.isArray(options) || !options.every((o) => isObj(o) && typeof o.value === 'string' && optStr(o.description)))
        return [...errors, translate(locale, 'jsonOptions')]
      if (errors.length) return errors
      return {
        ...base,
        kind: 'choice',
        options: options.map((o) => ({ value: String(o.value).trim(), description: String(o.description ?? '').trim() })),
      }
    }
    case 'score': {
      const levels = v.levels
      if (!Array.isArray(levels) || !levels.every((l) => isObj(l) && typeof l.label === 'string' && optStr(l.description)))
        return [...errors, translate(locale, 'jsonLevels')]
      if (errors.length) return errors
      return {
        ...base,
        kind: 'score',
        levels: levels.map((l) => ({ label: String(l.label).trim(), description: String(l.description ?? '').trim() })),
      }
    }
    case 'predicate': {
      if (!optStr(v.whenTrue) || !optStr(v.whenFalse)) errors.push(translate(locale, 'jsonCriteria'))
      if (errors.length) return errors
      const whenTrue = String(v.whenTrue ?? '').trim()
      const whenFalse = String(v.whenFalse ?? '').trim()
      return { ...base, kind: 'predicate', ...(whenTrue ? { whenTrue } : {}), ...(whenFalse ? { whenFalse } : {}) }
    }
    default:
      return [...errors, translate(locale, 'jsonKind')]
  }
}

/** Questions 全体の JSON を読み込む。問題があれば「何番目の、どの問いか」を付けたエラーを返す */
export function parseQuestionsJson(text: string, locale: Locale = DEFAULT_LOCALE): { questions: Question[] } | { errors: string[] } {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (e) {
    return { errors: [translate(locale, 'jsonInvalid', { error: e instanceof Error ? e.message : String(e) })] }
  }
  if (!Array.isArray(data)) return { errors: [translate(locale, 'jsonArray')] }

  const errors: string[] = []
  const questions: Question[] = []
  data.forEach((item, i) => {
    const label = translate(locale, 'jsonItem', { count: i + 1 }) +
      (isObj(item) && typeof item.name === 'string' && item.name ? translate(locale, 'jsonItemName', { name: item.name }) : '')
    const q = toQuestion(item, locale)
    if (Array.isArray(q)) {
      errors.push(...q.map((m) => translate(locale, 'jsonItemError', { item: label, error: m })))
      return
    }
    const others = data
      .filter((_, j) => j !== i)
      .map((o) => (isObj(o) && typeof o.name === 'string' ? o.name.trim() : ''))
    errors.push(...validateQuestion(q, others, locale).map((m) => translate(locale, 'jsonItemError', { item: label, error: m })))
    questions.push(q)
  })
  return errors.length ? { errors } : { questions }
}
