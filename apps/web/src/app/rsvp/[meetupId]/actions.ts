'use server';

import { RsvpSchema } from '@repo/shared';
import { verifyCaptcha } from './captcha';

function verifyNotRobot(formData: FormData) {
  const honeypot = formData.get('website');
  if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
    throw new Error('Bot check failed. Please try again.');
  }

  const notRobot = formData.get('notRobot');
  if (notRobot !== 'on') {
    throw new Error('Please confirm you are not a robot.');
  }
}

export async function submitRsvp(meetupId: number, formData: FormData) {
  verifyNotRobot(formData);
  verifyCaptcha(formData);

  const raw = {
    meetupId,
    name: formData.get('name'),
    email: formData.get('email'),
    bio: formData.get('bio'),
    role: formData.get('role'),
    company: formData.get('company'),
    goals: formData.get('goals'),
  };

  const dto = RsvpSchema.parse(raw);

  const res = await fetch('http://localhost:3001/rsvp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dto),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }

  return { success: true };
}
