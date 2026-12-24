import type { Changes, DiscoveryDoc, Level, Method, Parameter, Resource, Schema } from './generator.types.ts'

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/

// Code unit order: unlike localeCompare, it does not depend on the machine
const sortedEntries = <T>(object: Record<string, T>): [string, T][] =>
  Object.entries(object).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))

const capitalized = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1)

function jsdoc(schema: Schema, indent: string): string {
  const lines = (schema.description ?? '').split(/\r?\n/).map(line => line.trimEnd())
  schema.enum?.forEach((value, i) => {
    const text = schema.enumDescriptions?.[i]?.replace(/\s+/g, ' ').trim()
    lines.push(`- \`${value}\`${text ? `: ${text}` : ''}`)
  })
  if (schema.format) lines.push(`Format: ${schema.format}`)
  if (schema.readOnly) lines.push('Output only (read-only).')
  if (schema.deprecated) lines.push('@deprecated')
  while (lines[0] === '') lines.shift()
  if (!lines.length) return ''
  const body = lines.map(line => `${indent} *${line && ' '}${line.replaceAll('*/', '*\\/')}`)
  return `${indent}/**\n${body.join('\n')}\n${indent} */\n`
}

/** Turns a discovery document into TypeScript interfaces: its schemas, and `Service` with its methods as Apps Script has them. The same schemas always give the same text, whatever their key order. */
export function generate(doc: DiscoveryDoc): string {
  const interfaces = new Map<string, string>()

  function typeOf(schema: Schema, nestedName: string): string {
    if (schema.$ref) {
      if (!Object.hasOwn(doc.schemas, schema.$ref)) throw new Error(`Unknown $ref: ${schema.$ref}`)
      return schema.$ref
    }
    if (schema.enum) return [...new Set(schema.enum)].sort().map(value => JSON.stringify(value)).join(' | ')
    switch (schema.type) {
      case 'string':
      case 'boolean':
      case 'any':
        return schema.type
      case 'integer':
      case 'number':
        return 'number'
      case 'array': {
        const item = typeOf(schema.items ?? { type: 'any' }, `${nestedName}Item`)
        return item.includes(' | ') ? `(${item})[]` : `${item}[]`
      }
      case 'object':
        if (schema.properties) {
          addInterface(nestedName, schema)
          return nestedName
        }
        return `{ [key: string]: ${typeOf(schema.additionalProperties ?? { type: 'any' }, `${nestedName}Value`)} }`
      default:
        throw new Error(`Unsupported type at ${nestedName}: ${JSON.stringify(schema.type)}`)
    }
  }

  function addInterface(name: string, schema: Schema): void {
    if (!IDENTIFIER.test(name)) throw new Error(`Not a valid interface name: ${name}`)
    if (interfaces.has(name)) throw new Error(`Two schemas are named ${name}`)
    interfaces.set(name, '') // reserves the name before the nested ones are added
    const properties = sortedEntries(schema.properties ?? {}).map(([key, property]) => {
      const type = typeOf(property, name + capitalized(key))
      return `${jsdoc(property, '  ')}  ${IDENTIFIER.test(key) ? key : JSON.stringify(key)}?: ${type}\n`
    })
    interfaces.set(name, `${jsdoc(schema, '')}export interface ${name} {\n${properties.join('')}}\n`)
  }

  /** Adds an interface that isn't a schema. */
  function add(name: string, description: string, members: string[]): string {
    if (interfaces.has(name)) throw new Error(`Two interfaces are named ${name}`)
    interfaces.set(name, `${jsdoc({ description }, '')}export interface ${name} {\n${members.join('')}}\n`)
    return name
  }

  function parameterType(parameter: Parameter): string {
    const type = typeOf(parameter, '')
    return parameter.repeated ? `${type} | ${type.includes(' | ') ? `(${type})` : type}[]` : type
  }

  /** `list(fileId: string, optionalArgs?: PermissionsListOptions): PermissionList` */
  function methodOf(path: string, name: string, method: Method): string {
    const parameters = method.parameters ?? {}, order = method.parameterOrder ?? []
    const optional = sortedEntries({ ...parameters, ...(doc.parameters?.fields && { fields: doc.parameters.fields }) })
      .filter(([key]) => !order.includes(key))
    const args: string[] = []
    // Apps Script wants the request body first, then what is required, and then the file
    if (method.request?.$ref) args.push(`${order.includes('resource') ? 'body' : 'resource'}: ${typeOf(method.request, '')}`)
    for (const key of order) args.push(`${key.replace(/[^\w$]+(.)/g, (_, c: string) => c.toUpperCase())}: ${parameterType(parameters[key]!)}`)
    if (method.supportsMediaUpload) args.push('mediaData?: any')
    const options = optional.length
      ? add(`${path}${capitalized(name)}Options`, `Optional parameters of \`${name}\`.`, optional.map(([key, parameter]) =>
        `${jsdoc(parameter, '  ')}  ${IDENTIFIER.test(key) ? key : JSON.stringify(key)}?: ${parameterType(parameter)}\n`))
      : ''
    // only the Calendar service takes them: https://developers.google.com/apps-script/advanced/calendar
    const headers = doc.name === 'calendar' ? ['headers?: { [key: string]: string }'] : []
    const documentation = jsdoc({ description: method.description, deprecated: method.deprecated }, '  ')
    const signature = (last: string, result: string) => `${documentation}  ${name}(${[...args, ...(last ? [last] : []), ...headers].join(', ')}): ${result}\n`
    const result = method.response?.$ref ? typeOf(method.response, '') : 'void'
    return (method.supportsMediaDownload && options ? signature(`optionalArgs: ${options} & { alt: "media" }`, 'string') : '')
      + signature(options && `optionalArgs?: ${options}`, result)
  }

  function addCollection(name: string, path: string, description: string, resource: Resource): string {
    const collections = sortedEntries(resource.resources ?? {}).map(([key, inner]) => {
      const innerPath = path + capitalized(key)
      return `  ${capitalized(key)}: ${addCollection(`${innerPath}Collection`, innerPath, `Methods of \`${key}\`.`, inner)}\n`
    })
    // `delete` is `remove` in Apps Script
    const methods = sortedEntries(resource.methods ?? {}).map(([key, method]) => methodOf(path, key === 'delete' ? 'remove' : key, method))
    return add(name, description, [...collections, ...methods])
  }

  for (const [name, schema] of sortedEntries(doc.schemas)) {
    if (schema.type === 'object') addInterface(name, schema)
    // such as `any`
    else interfaces.set(name, `${jsdoc(schema, '')}export type ${name} = ${typeOf(schema, name)}\n`)
  }
  if (doc.resources) addCollection('Service', '', 'The advanced service in Apps Script.', doc)
  const header = `// Generated by scripts/update.ts from the ${doc.name} ${doc.version} discovery document. Do not edit.\n\n`
    + `/**\n * Types of the Google ${doc.name} API ${doc.version}.\n *\n * @module\n */\n`
  return [header, ...sortedEntries(Object.fromEntries(interfaces)).map(([, text]) => text)].join('\n')
}

/** Reads back the members of a generated file: `Interface` -> '' and `Interface.property` -> its type, or its signatures. */
function membersOf(source: string): Map<string, string> {
  const members = new Map<string, string>()
  let current = ''
  for (const line of source.split(/\r?\n/)) {
    const start = /^export interface (\S+) \{/.exec(line)
    if (start) {
      current = start[1]!
      members.set(current, '')
      continue
    }
    const alias = /^export type (\S+) = (.+)$/.exec(line)
    if (alias) members.set(alias[1]!, alias[2]!)
    const property = /^ {2}([\w$]+|"(?:[^"\\]|\\.)*")\?: (.+)$/.exec(line)
    if (property) members.set(`${current}.${property[1]}`, property[2]!)
    const method = /^ {2}([\w$]+)(\(.*\): .+|: \w+Collection)$/.exec(line)
    if (method) {
      const name = `${current}.${method[1]}`, before = members.get(name)
      members.set(name, before ? `${before}; ${method[2]}` : method[2]!)
    }
  }
  return members
}

/** Whether `after` is `before` with more enum values. */
function isWiderEnum(before: string, after: string): boolean {
  const pattern = /^(\(?)("[^"]*"(?: \| "[^"]*")*)(\)?(?:\[\])*)$/
  const a = pattern.exec(before), b = pattern.exec(after)
  if (!a || !b || a[3]!.replace(')', '') !== b[3]!.replace(')', '')) return false
  const values = new Set(b[2]!.split(' | '))
  return a[2]!.split(' | ').every(value => values.has(value))
}

/** Compares two generated files. */
export function compare(before: string, after: string): Changes {
  const old = membersOf(before), current = membersOf(after)
  const added: string[] = [], removed: string[] = [], changed: string[] = []
  for (const [name, type] of current) {
    const oldType = old.get(name)
    if (oldType === undefined) added.push(name)
    else if (oldType !== type) {
      if (isWiderEnum(oldType, type)) added.push(`${name} (new enum values)`)
      else changed.push(`${name}: ${oldType} -> ${type}`)
    }
  }
  for (const name of old.keys()) if (!current.has(name)) removed.push(name)
  const level: Level = removed.length || changed.length ? 'breaking'
    : added.length ? 'minor'
      : before !== after ? 'patch' : 'none'
  return { level, added, removed, changed }
}

/** The next version. A breaking change at 1.x or later needs a MAJOR release, which is never chosen automatically. */
export function nextVersion(version: string, level: Level): string {
  const [major, minor, patch] = version.split('.').map(Number) as [number, number, number]
  if (level === 'none' || (level === 'breaking' && major > 0)) return version
  return level === 'patch' ? `${major}.${minor}.${patch + 1}` : `${major}.${minor + 1}.0`
}
