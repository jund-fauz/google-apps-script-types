/** The part of a JSON schema that Google's discovery documents use. */
export interface Schema {
  $ref?: string
  type?: string
  format?: string
  description?: string
  deprecated?: boolean
  readOnly?: boolean
  enum?: string[]
  enumDescriptions?: string[]
  items?: Schema
  properties?: Record<string, Schema>
  additionalProperties?: Schema
}

export interface DiscoveryDoc {
  name: string
  version: string
  revision: string
  schemas: Record<string, Schema>
}

/** `breaking`: something was removed or changed type; `minor`: something was added; `patch`: only comments differ. */
export type Level = 'none' | 'patch' | 'minor' | 'breaking'

export interface Changes {
  level: Level
  added: string[]
  removed: string[]
  changed: string[]
}
