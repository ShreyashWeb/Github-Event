import { createHmac, randomInt, timingSafeEqual } from 'crypto';

const CAPTCHA_SECRET = process.env.CAPTCHA_SECRET ?? 'devdays-local-captcha-secret';
const CAPTCHA_TTL_MS = 10 * 60 * 1000;

function signPayload(payload: string) {
  return createHmac('sha256', CAPTCHA_SECRET).update(payload).digest('hex');
}

export function createCaptchaChallenge() {
  const a = randomInt(1, 10);
  const b = randomInt(1, 10);
  const issuedAt = Date.now();
  const payload = `${a}:${b}:${issuedAt}`;
  const signature = signPayload(payload);

  return {
    prompt: `What is ${a} + ${b}?`,
    token: `${payload}:${signature}`,
  };
}

function safeSignatureEqual(actual: string, expected: string) {
  const actualBuffer = Buffer.from(actual);
  const expectedBuffer = Buffer.from(expected);

  if (actualBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(actualBuffer, expectedBuffer);
}

export function verifyCaptcha(formData: FormData) {
  const token = formData.get('captchaToken');
  const answer = formData.get('captchaAnswer');

  if (typeof token !== 'string' || typeof answer !== 'string') {
    throw new Error('CAPTCHA is required.');
  }

  const [aRaw, bRaw, issuedAtRaw, signature] = token.split(':');
  if (!aRaw || !bRaw || !issuedAtRaw || !signature) {
    throw new Error('Invalid CAPTCHA token.');
  }

  const payload = `${aRaw}:${bRaw}:${issuedAtRaw}`;
  const expectedSignature = signPayload(payload);
  if (!safeSignatureEqual(signature, expectedSignature)) {
    throw new Error('Invalid CAPTCHA signature.');
  }

  const issuedAt = Number(issuedAtRaw);
  if (!Number.isFinite(issuedAt) || Date.now() - issuedAt > CAPTCHA_TTL_MS) {
    throw new Error('CAPTCHA expired. Please refresh and try again.');
  }

  const expectedAnswer = Number(aRaw) + Number(bRaw);
  const numericAnswer = Number(answer.trim());
  if (!Number.isFinite(numericAnswer) || numericAnswer !== expectedAnswer) {
    throw new Error('Incorrect CAPTCHA answer.');
  }
}