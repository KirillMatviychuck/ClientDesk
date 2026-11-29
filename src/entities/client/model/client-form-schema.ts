import { z } from 'zod'

import { CLIENT_SOURCES, CLIENT_TYPES } from './constants'

/** Optional text field: trimmed, '' means "not set". */
const optionalText = (max: number) => z.string().trim().max(max, `Use at most ${max} characters`)

const PHONE_PATTERN = /^\+?[0-9\s().-]{5,25}$/

/** Client form (CLI-1). Values stay strings for the form; '' maps to null on save. */
export const clientFormSchema = z.object({
  type: z.enum(CLIENT_TYPES),
  name: z.string().trim().min(1, 'Enter a name').max(200, 'Use at most 200 characters'),
  email: optionalText(320).refine((value) => !value || z.email().safeParse(value).success, {
    message: 'Enter a valid email address',
  }),
  phone: optionalText(50).refine((value) => !value || PHONE_PATTERN.test(value), {
    message: 'Enter a valid phone number',
  }),
  website: optionalText(500).refine(
    (value) => !value || z.url({ protocol: /^https?$/ }).safeParse(value).success,
    { message: 'Enter a full URL, e.g. https://example.com' },
  ),
  country: optionalText(100),
  source: z.enum(CLIENT_SOURCES),
  taxNumber: optionalText(50),
  address: optionalText(500),
  notes: optionalText(5000),
  tags: z
    .array(z.string().trim().min(1).max(50, 'Use at most 50 characters per tag'))
    .max(20, 'Use at most 20 tags'),
})

export type ClientFormValues = z.output<typeof clientFormSchema>

export const CLIENT_FORM_DEFAULTS: ClientFormValues = {
  type: 'company',
  name: '',
  email: '',
  phone: '',
  website: '',
  country: '',
  source: 'other',
  taxNumber: '',
  address: '',
  notes: '',
  tags: [],
}
