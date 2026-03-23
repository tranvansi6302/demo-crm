// Login Request
import { loginSchema } from './auth.schema'
import { z } from 'zod'

// extend zod schema
export type LoginRequest = z.infer<typeof loginSchema>
export type LoginResponse = {
    id: number
    fullName: string
    token: string
}
