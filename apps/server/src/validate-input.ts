import { BadRequestException } from '@nestjs/common'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { Ajv } from 'ajv'
import { parse } from 'yaml'
import type { components } from '@repo/shared'

type Types = components['schemas']
const specFile = join(__dirname, 'openapi.yaml')
const schemas = parse(
  readFileSync(existsSync(specFile) ? specFile : join(__dirname, '../../../docs/openapi.yaml'), 'utf8'),
).components.schemas
const validator = new Ajv().addKeyword('example')
for (const name of Object.keys(schemas)) validator.addSchema(schemas[name], '#/components/schemas/' + name)

export function check<T extends 'WxLogin' | 'AddressFields' | 'AddressCreate' | 'ProductInput' | 'CategoryEdit' | 'BatchEdit'>(key: T, value: unknown): Types[T] {
  if (!validator.validate('#/components/schemas/' + key, value)) throw new BadRequestException()
  return value as Types[T]
}
