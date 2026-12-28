import assert from 'node:assert/strict';
import test from 'node:test';
import { AuthError, authenticateUser } from '../src/services/authService.ts';

test('signup requires email, rejects duplicate phone/email, and login works by phone or email', async () => {
  const suffix = Math.floor(10000 + Math.random() * 89999);
  const tenDigits = `99999${suffix}`;
  const email = `user${suffix}@example.com`;

  // 0. Rejects signup without email
  await assert.rejects(
    () => authenticateUser({ name: 'No Email', phone: tenDigits, mode: 'signup' }),
    (err) => err instanceof AuthError && err.statusCode === 400,
  );

  // 1. Rejects non-10-digit phone
  await assert.rejects(
    () => authenticateUser({ name: 'Bad Phone', phone: '12345', email, mode: 'signup' }),
    (err) => err instanceof AuthError && err.statusCode === 400,
  );

  // 2. Login before signup fails with 404 (both phone and email)
  await assert.rejects(
    () => authenticateUser({ phone: tenDigits, loginBy: 'phone', mode: 'login' }),
    (err) => err instanceof AuthError && err.statusCode === 404,
  );
  await assert.rejects(
    () => authenticateUser({ email, loginBy: 'email', mode: 'login' }),
    (err) => err instanceof AuthError && err.statusCode === 404,
  );

  // 3. First signup succeeds
  const created = await authenticateUser({
    name: 'Test Commuter',
    phone: tenDigits,
    email,
    mode: 'signup',
  });
  assert.equal(created.user.phone, `+91 ${tenDigits}`);
  assert.equal(created.user.email, email);

  // 4. Duplicate phone fails with 409
  await assert.rejects(
    () =>
      authenticateUser({
        name: 'Duplicate Phone',
        phone: `+91 ${tenDigits}`,
        email: `other${suffix}@example.com`,
        mode: 'signup',
      }),
    (err) => err instanceof AuthError && err.statusCode === 409,
  );

  // 5. Duplicate email fails with 409
  await assert.rejects(
    () =>
      authenticateUser({
        name: 'Duplicate Email',
        phone: `98888${suffix}`,
        email: email.toUpperCase(),
        mode: 'signup',
      }),
    (err) => err instanceof AuthError && err.statusCode === 409,
  );

  // 6. Login via phone succeeds
  const byPhone = await authenticateUser({ phone: tenDigits, loginBy: 'phone', mode: 'login' });
  assert.equal(byPhone.user.name, 'Test Commuter');

  // 7. Login via email succeeds
  const byEmail = await authenticateUser({ email, loginBy: 'email', mode: 'login' });
  assert.equal(byEmail.user.name, 'Test Commuter');
});
