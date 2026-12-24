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

/** A parameter in the path or query of a request. */
export interface Parameter extends Schema {
  required?: boolean
  repeated?: boolean
}

export interface Method {
  description?: string
  deprecated?: boolean
  parameters?: Record<string, Parameter>
  /** The required parameters. */
  parameterOrder?: string[]
  request?: { $ref?: string }
  response?: { $ref?: string }
  supportsMediaDownload?: boolean
  supportsMediaUpload?: boolean
}

export interface Resource {
  methods?: Record<string, Method>
  resources?: Record<string, Resource>
}

export interface DiscoveryDoc extends Resource {
  name: string
  version: string
  revision: string
  schemas: Record<string, Schema>
  /** What every method takes. */
  parameters?: Record<string, Parameter>
}

/** `breaking`: something was removed or changed type; `minor`: something was added; `patch`: only comments differ. */
export type Level = 'none' | 'patch' | 'minor' | 'breaking'

export interface Changes {
  level: Level
  added: string[]
  removed: string[]
  changed: string[]
}
