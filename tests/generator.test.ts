import { readdirSync } from 'node:fs'
import { expect, test } from 'vitest'
import manifest from '../jsr.json' with { type: 'json' }
import { compare, generate, nextVersion } from '../scripts/generator.ts'
import type { DiscoveryDoc, Schema } from '../scripts/generator.types.ts'

const doc = (properties: Record<string, Schema>, more: Record<string, Schema> = {}): DiscoveryDoc => ({
  name: 'test', version: 'v1', revision: '20260101', schemas: { Main: { type: 'object', properties }, ...more }
})
const main = (properties: Record<string, Schema>) => generate(doc(properties))

test('maps every kind of type', () => {
  const text = generate(doc({
    text: { type: 'string' },
    count: { type: 'integer', format: 'int32' },
    flag: { type: 'boolean' },
    other: { $ref: 'Other' },
    list: { type: 'array', items: { $ref: 'Other' } },
    mode: { type: 'string', enum: ['B', 'A'] },
    modes: { type: 'array', items: { type: 'string', enum: ['A', 'B'] } },
    map: { type: 'object', additionalProperties: { type: 'number' } },
    free: { type: 'object' },
    nested: { type: 'object', properties: { id: { type: 'string' } } },
    'odd-key': { type: 'string' }
  }, { Other: { type: 'object' } }))
  for (const line of [
    'text?: string', 'count?: number', 'flag?: boolean', 'other?: Other', 'list?: Other[]', 'mode?: "A" | "B"',
    'modes?: ("A" | "B")[]', 'map?: { [key: string]: number }', 'free?: { [key: string]: any }',
    'nested?: MainNested', '"odd-key"?: string'
  ]) expect(text).toContain(`\n  ${line}\n`)
  expect(text).toContain('export interface MainNested {\n')
})

test('does not depend on the key order', () => {
  const a: Schema = { type: 'string' }, b: Schema = { type: 'boolean' }
  expect(main({ a, b })).toBe(main({ b, a }))
})

test('a description cannot close its comment', () => {
  expect(main({ a: { type: 'string', description: 'x */ y' } })).toContain('x *\\/ y')
})

test('rejects what it cannot represent', () => {
  expect(() => main({ a: { type: 'tuple' } })).toThrow('Unsupported type')
  expect(() => main({ a: { $ref: 'Missing' } })).toThrow('Unknown $ref')
  expect(() => generate(doc({ x: { type: 'object', properties: {} } }, { MainX: { type: 'object' } }))).toThrow('Two schemas')
})

test('classifies changes', () => {
  const base = main({ a: { type: 'string', enum: ['A'] } })
  expect(compare(base, base).level).toBe('none')
  expect(compare(base, main({ a: { type: 'string', enum: ['A'], description: 'new' } })).level).toBe('patch')
  expect(compare(base, main({ a: { type: 'string', enum: ['A', 'B'] } })).level).toBe('minor')
  expect(compare(base, main({ a: { type: 'string', enum: ['A'] }, b: { type: 'string' } })).added).toEqual(['Main.b'])
  expect(compare(base, main({})).removed).toEqual(['Main.a'])
  expect(compare(base, main({ a: { type: 'number' } })).level).toBe('breaking')
  expect(compare(base, main({ a: { type: 'string', enum: ['B'] } })).level).toBe('breaking')
})

test('an enum array that gets its second value is not breaking', () => {
  const list = (values: string[]) => main({ a: { type: 'array', items: { type: 'string', enum: values } } })
  expect(compare(list(['A']), list(['A', 'B'])).level).toBe('minor')
})

test('bumps by semantic versioning, and never to a MAJOR', () => {
  expect(nextVersion('0.1.2', 'none')).toBe('0.1.2')
  expect(nextVersion('0.1.2', 'patch')).toBe('0.1.3')
  expect(nextVersion('0.1.2', 'minor')).toBe('0.2.0')
  expect(nextVersion('0.1.2', 'breaking')).toBe('0.2.0')
  expect(nextVersion('1.1.2', 'breaking')).toBe('1.1.2')
})

test('every generated file is an entrypoint with a module doc', () => {
  const apis = readdirSync('src').filter(file => file !== 'index.ts')
  expect(Object.values(manifest.exports).sort()).toEqual(['index.ts', ...apis].map(file => `./src/${file}`).sort())
  expect(main({})).toContain(' * @module\n')
})
