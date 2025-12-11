import { z } from 'zod'

describe('Zod Schema Validation', () => {
  describe('Zod Library', () => {
    test('should be able to import Zod', () => {
      expect(z).toBeDefined()
      expect(typeof z.string).toBe('function')
      expect(typeof z.number).toBe('function')
      expect(typeof z.object).toBe('function')
    })

    test('should be able to create a simple schema', () => {
      const schema = z.object({
        name: z.string(),
        age: z.number(),
      })

      expect(schema).toBeDefined()
      expect(typeof schema.parse).toBe('function')
    })

    test('should validate data with schema', () => {
      const userSchema = z.object({
        id: z.string(),
        email: z.string().email(),
        age: z.number().min(0),
      })

      const validData = {
        id: '123',
        email: 'test@example.com',
        age: 25,
      }

      const result = userSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    test('should reject invalid data with schema', () => {
      const userSchema = z.object({
        email: z.string().email(),
        age: z.number().min(0),
      })

      const invalidData = {
        email: 'not-an-email',
        age: -5,
      }

      const result = userSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    test('should support optional fields', () => {
      const schema = z.object({
        required: z.string(),
        optional: z.string().optional(),
      })

      const validData = { required: 'test' }
      const result = schema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    test('should support default values', () => {
      const schema = z.object({
        name: z.string(),
        role: z.string().default('user'),
      })

      const data = { name: 'John' }
      const result = schema.parse(data)
      expect(result.role).toBe('user')
    })

    test('should support array validation', () => {
      const schema = z.object({
        tags: z.array(z.string()),
      })

      const validData = { tags: ['tag1', 'tag2'] }
      const result = schema.safeParse(validData)
      expect(result.success).toBe(true)

      const invalidData = { tags: ['tag1', 123] }
      const invalidResult = schema.safeParse(invalidData)
      expect(invalidResult.success).toBe(false)
    })

    test('should support nested object validation', () => {
      const addressSchema = z.object({
        street: z.string(),
        city: z.string(),
        zipCode: z.string(),
      })

      const userSchema = z.object({
        name: z.string(),
        address: addressSchema,
      })

      const validData = {
        name: 'John',
        address: {
          street: '123 Main St',
          city: 'Anytown',
          zipCode: '12345',
        },
      }

      const result = userSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    test('should support custom refinements', () => {
      const passwordSchema = z
        .string()
        .min(8)
        .refine((val) => /[A-Z]/.test(val), {
          message: 'Password must contain at least one uppercase letter',
        })

      const validPassword = 'Password123'
      expect(passwordSchema.safeParse(validPassword).success).toBe(true)

      const invalidPassword = 'password123'
      expect(passwordSchema.safeParse(invalidPassword).success).toBe(false)
    })

    test('should support type inference', () => {
      const userSchema = z.object({
        id: z.string(),
        name: z.string(),
        email: z.string().email(),
      })

      type User = z.infer<typeof userSchema>

      const user: User = {
        id: '1',
        name: 'John',
        email: 'john@example.com',
      }

      expect(user).toBeDefined()
      expect(typeof user.id).toBe('string')
      expect(typeof user.name).toBe('string')
      expect(typeof user.email).toBe('string')
    })
  })

  describe('Naming Convention Validation', () => {
    test('should validate camelCase for TypeScript', () => {
      const camelCaseRegex = /^[a-z][a-zA-Z0-9]*$/

      const validNames = ['userName', 'getUserData', 'userId']
      const invalidNames = ['UserName', 'user_name', 'User-Name']

      validNames.forEach((name) => {
        expect(camelCaseRegex.test(name)).toBe(true)
      })

      invalidNames.forEach((name) => {
        expect(camelCaseRegex.test(name)).toBe(false)
      })
    })

    test('should validate snake_case for database', () => {
      const snakeCaseRegex = /^[a-z][a-z0-9_]*$/

      const validNames = ['user_name', 'get_user_data', 'user_id']
      const invalidNames = ['userName', 'User_Name', 'user-name']

      validNames.forEach((name) => {
        expect(snakeCaseRegex.test(name)).toBe(true)
      })

      invalidNames.forEach((name) => {
        expect(snakeCaseRegex.test(name)).toBe(false)
      })
    })

    test('should validate PascalCase for components', () => {
      const pascalCaseRegex = /^[A-Z][a-zA-Z0-9]*$/

      const validNames = ['UserProfile', 'NavigationBar', 'HomePage']
      const invalidNames = ['userProfile', 'User_Profile', 'user-profile']

      validNames.forEach((name) => {
        expect(pascalCaseRegex.test(name)).toBe(true)
      })

      invalidNames.forEach((name) => {
        expect(pascalCaseRegex.test(name)).toBe(false)
      })
    })
  })
})
