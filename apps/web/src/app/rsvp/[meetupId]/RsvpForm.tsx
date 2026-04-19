'use client';

import { useActionState } from 'react';
import { submitRsvp } from './actions';

interface RsvpFormProps {
  meetupId: number;
  captchaPrompt: string;
  captchaToken: string;
}

type State = { success?: boolean; error?: string } | null;

export default function RsvpForm({ meetupId, captchaPrompt, captchaToken }: RsvpFormProps) {
  const [state, formAction, pending] = useActionState(
    async (_prev: State, formData: FormData): Promise<State> => {
      try {
        await submitRsvp(meetupId, formData);
        return { success: true };
      } catch (err) {
        return { error: err instanceof Error ? err.message : 'Something went wrong.' };
      }
    },
    null,
  );

  if (state?.success) {
    return (
      <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 font-medium">
        ✅ You&apos;re registered! See you there.
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-5 max-w-md">
      <input type="hidden" name="captchaToken" value={captchaToken} />
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium text-gray-700">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          minLength={2}
          className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Your name"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="text-sm font-medium text-gray-700">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="you@example.com"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="bio" className="text-sm font-medium text-gray-700">
          Short Bio
        </label>
        <textarea
          id="bio"
          name="bio"
          required
          minLength={10}
          maxLength={500}
          rows={4}
          className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Tell us a little about yourself"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="role" className="text-sm font-medium text-gray-700">
          Role (optional)
        </label>
        <input
          id="role"
          name="role"
          type="text"
          maxLength={100}
          className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="e.g. Frontend Developer"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="company" className="text-sm font-medium text-gray-700">
          Company (optional)
        </label>
        <input
          id="company"
          name="company"
          type="text"
          maxLength={120}
          className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="e.g. Contoso"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="goals" className="text-sm font-medium text-gray-700">
          What do you want to learn? (optional)
        </label>
        <textarea
          id="goals"
          name="goals"
          maxLength={500}
          rows={3}
          className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Share topics you are interested in"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="captchaAnswer" className="text-sm font-medium text-gray-700">
          CAPTCHA: {captchaPrompt}
        </label>
        <input
          id="captchaAnswer"
          name="captchaAnswer"
          type="text"
          required
          inputMode="numeric"
          className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter the answer"
        />
      </div>

      <label className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-3">
        <input
          id="notRobot"
          name="notRobot"
          type="checkbox"
          required
          className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <span className="text-sm text-gray-700">I confirm I am not a robot.</span>
      </label>

      {state?.error && (
        <p className="text-red-600 text-sm">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="bg-blue-600 text-white font-medium px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
      >
        {pending ? 'Submitting…' : 'RSVP'}
      </button>
    </form>
  );
}
