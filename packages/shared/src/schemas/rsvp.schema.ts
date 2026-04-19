import { z } from 'zod';

const OptionalText = (max: number) =>
  z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() : ''),
    z.string().max(max),
  );

export const RsvpSchema = z.object({
  meetupId: z.number().int().positive(),
  name: z.string().trim().min(2).max(100),
  email: z.string().email(),
  bio: z.string().trim().min(10).max(500),
  role: OptionalText(100),
  company: OptionalText(120),
  goals: OptionalText(500),
});

export type RsvpDto = z.infer<typeof RsvpSchema>;
