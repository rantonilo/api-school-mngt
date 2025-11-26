import { test } from '@japa/runner'
import User from '#models/user'
import testUtils from '@adonisjs/core/services/test_utils'

test.group('Auth - Register', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('should register a new professor with valid data', async ({ client, assert }) => {
    const response = await client.post('/api/auth/register').json({
      email: 'newprof@school.com',
      password: 'password123',
      fullName: 'New Professor',
      subject: 'Mathematics',
    })

    response.assertStatus(201)
    response.assertBodyContains({
      message: 'Registration successful',
    })
    assert.exists(response.body().token)
    assert.equal(response.body().user.role, 'professor')
    assert.equal(response.body().user.email, 'newprof@school.com')
  })

  test('should fail with invalid email format', async ({ client }) => {
    const response = await client.post('/api/auth/register').json({
      email: 'invalid-email',
      password: 'password123',
      fullName: 'Test User',
    })

    response.assertStatus(422)
    response.assertBodyContains({
      message: 'Validation failed',
    })
  })

  test('should fail with short password (less than 6 chars)', async ({ client }) => {
    const response = await client.post('/api/auth/register').json({
      email: 'test@school.com',
      password: '123',
      fullName: 'Test User',
    })

    response.assertStatus(422)
  })

  test('should fail with missing required fields', async ({ client }) => {
    const response = await client.post('/api/auth/register').json({
      email: 'test@school.com',
      // password manquant
    })

    response.assertStatus(422)
  })

  test('should fail with duplicate email', async ({ client }) => {
    // Créer un premier utilisateur
    await User.create({
      email: 'duplicate@school.com',
      password: 'password123',
      fullName: 'First User',
      role: 'professor',
    })

    // Tenter de créer un second avec le même email
    const response = await client.post('/api/auth/register').json({
      email: 'duplicate@school.com',
      password: 'password123',
      fullName: 'Second User',
    })

    response.assertStatus(422)
  })

  test('should fail with extremely long input', async ({ client }) => {
    const response = await client.post('/api/auth/register').json({
      email: 'test@school.com',
      password: 'password123',
      fullName: 'A'.repeat(300), // Dépasse la limite
    })

    response.assertStatus(422)
  })

  test('should handle SQL injection attempt by escaping', async ({ client }) => {
    const response = await client.post('/api/auth/register').json({
      email: "test-injection@school.com",
      password: 'password123',
      fullName: "Test'; DROP TABLE users; --",
    })

    // Devrait réussir mais avec les caractères échappés
    response.assertStatus(201)
  })

  test('should trim whitespace from inputs', async ({ client, assert }) => {
    const response = await client.post('/api/auth/register').json({
      email: '  whitespace@school.com  ',
      password: 'password123',
      fullName: '  Test User  ',
    })

    response.assertStatus(201)
    assert.equal(response.body().user.email, 'whitespace@school.com')
  })

  test('should handle special characters in name', async ({ client }) => {
    const response = await client.post('/api/auth/register').json({
      email: 'special@school.com',
      password: 'password123',
      fullName: "O'Connor-Smith",
    })

    response.assertStatus(201)
  })
})

test.group('Auth - Login', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('should login with valid credentials', async ({ client, assert }) => {
    await User.create({
      email: 'login@school.com',
      password: 'password123',
      fullName: 'Login Test',
      role: 'professor',
    })

    const response = await client.post('/api/auth/login').json({
      email: 'login@school.com',
      password: 'password123',
    })

    response.assertStatus(200)
    assert.exists(response.body().token)
    assert.equal(response.body().user.email, 'login@school.com')
  })

  test('should fail with non-existent email', async ({ client }) => {
    const response = await client.post('/api/auth/login').json({
      email: 'nonexistent@school.com',
      password: 'password123',
    })

    response.assertStatus(401)
  })

  test('should fail with wrong password', async ({ client }) => {
    await User.create({
      email: 'wrongpass@school.com',
      password: 'correctpassword',
      fullName: 'Test User',
      role: 'professor',
    })

    const response = await client.post('/api/auth/login').json({
      email: 'wrongpass@school.com',
      password: 'wrongpassword',
    })

    response.assertStatus(401)
  })

  test('should fail with empty credentials', async ({ client }) => {
    const response = await client.post('/api/auth/login').json({
      email: '',
      password: '',
    })

    response.assertStatus(422)
  })

  test('should fail with missing password', async ({ client }) => {
    const response = await client.post('/api/auth/login').json({
      email: 'test@school.com',
    })

    response.assertStatus(422)
  })

  test('should be case-sensitive for password', async ({ client }) => {
    await User.create({
      email: 'case@school.com',
      password: 'Password123',
      fullName: 'Case Test',
      role: 'professor',
    })

    const response = await client.post('/api/auth/login').json({
      email: 'case@school.com',
      password: 'password123', // Différente casse
    })

    response.assertStatus(401)
  })

  test('should handle brute force attempts gracefully', async ({ client }) => {
    await User.create({
      email: 'brute@school.com',
      password: 'password123',
      fullName: 'Brute Test',
      role: 'professor',
    })

    // Simuler plusieurs tentatives échouées
    for (let i = 0; i < 5; i++) {
      const response = await client.post('/api/auth/login').json({
        email: 'brute@school.com',
        password: 'wrongpassword',
      })
      response.assertStatus(401)
    }
  })
})

test.group('Auth - Profile', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('should get user profile with valid token', async ({ client }) => {
    const user = await User.create({
      email: 'profile@school.com',
      password: 'password123',
      fullName: 'Profile Test',
      role: 'professor',
    })

    const token = await User.accessTokens.create(user)

    const response = await client
      .get('/api/auth/me')
      .bearerToken(token.value!.release())

    response.assertStatus(200)
    response.assertBodyContains({
      user: {
        email: 'profile@school.com',
      },
    })
  })

  test('should fail without token', async ({ client }) => {
    const response = await client.get('/api/auth/me')

    response.assertStatus(401)
  })

  test('should fail with invalid token', async ({ client }) => {
    const response = await client
      .get('/api/auth/me')
      .bearerToken('invalid-token-123')

    response.assertStatus(401)
  })

  test('should fail with expired token', async ({ client }) => {
    const response = await client
      .get('/api/auth/me')
      .bearerToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.expired')

    response.assertStatus(401)
  })

  test('should fail with malformed Bearer header', async ({ client }) => {
    const response = await client
      .get('/api/auth/me')
      .header('Authorization', 'InvalidFormat token123')

    response.assertStatus(401)
  })
})

test.group('Auth - Logout', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('should logout successfully', async ({ client }) => {
    const user = await User.create({
      email: 'logout@school.com',
      password: 'password123',
      fullName: 'Logout Test',
      role: 'professor',
    })

    const token = await User.accessTokens.create(user)
    const tokenValue = token.value!.release()

    const response = await client
      .post('/api/auth/logout')
      .bearerToken(tokenValue)

    response.assertStatus(200)

    // Vérifier que le token ne fonctionne plus
    const testResponse = await client
      .get('/api/auth/me')
      .bearerToken(tokenValue)

    testResponse.assertStatus(401)
  })

  test('should fail logout without token', async ({ client }) => {
    const response = await client.post('/api/auth/logout')

    response.assertStatus(401)
  })
})