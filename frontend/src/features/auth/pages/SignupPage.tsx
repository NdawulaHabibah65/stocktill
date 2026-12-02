import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { register as registerAccount, RegisterResult } from '../api/auth';
import { passwordIssue } from '../lib/passwordPolicy';
import { AuthShell } from '../components/AuthShell';
import { getApiErrorMessage } from '../../../shared/http/errors';

const signupSchema = z
  .object({
    first_name: z.string().trim().min(1, 'Enter your first name'),
    last_name: z.string().trim().min(1, 'Enter your last name'),
    email: z.string().email('Enter a valid email'),
    password: z.string(),
    confirm: z.string(),
  })
  .superRefine((data, ctx) => {
    const issue = passwordIssue(data.password);
    if (issue) ctx.addIssue({ code: 'custom', path: ['password'], message: issue });
    if (data.confirm !== data.password) {
      ctx.addIssue({ code: 'custom', path: ['confirm'], message: 'Passwords do not match' });
    }
  });

type SignupFormData = z.infer<typeof signupSchema>;

export function SignupPage() {
  const navigate = useNavigate();
  const [pending, setPending] = useState<RegisterResult | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({ resolver: zodResolver(signupSchema) });

  const mutation = useMutation({
    mutationFn: ({ confirm: _confirm, ...data }: SignupFormData) => registerAccount(data),
    onSuccess: (result) => {
      if (result.status === 'active') {
        navigate('/login', {
          replace: true,
          state: { registered: 'Account created. Sign in to set up your shop.' },
        });
      } else {
        setPending(result);
      }
    },
  });

  if (pending) {
    return (
      <AuthShell title="Almost there" subtitle="Your account is waiting for approval.">
        <div className="rounded-xl border border-surface-100 bg-white p-5">
          <p className="text-surface-600">
            <span className="font-semibold text-ink">{pending.email}</span> is registered as a
            cashier. The shop owner needs to approve it before you can sign in.
          </p>
          <p className="mt-3 text-sm text-surface-500">
            Ask them to open <span className="font-semibold">Users</span> and tap{' '}
            <span className="font-semibold">Approve</span> next to your name.
          </p>
        </div>
        <Link to="/login" className="btn-secondary mt-6 w-full py-3">
          Back to sign in
        </Link>
      </AuthShell>
    );
  }

  const field = (name: keyof SignupFormData) => errors[name]?.message;

  return (
    <AuthShell title="Create your account" subtitle="It takes under a minute.">
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="first_name" className="label">First name</label>
            <input id="first_name" autoComplete="given-name" {...register('first_name')} className={`input ${field('first_name') ? 'border-error' : ''}`} />
            {field('first_name') && <p className="mt-1 text-xs text-error">{field('first_name')}</p>}
          </div>
          <div>
            <label htmlFor="last_name" className="label">Last name</label>
            <input id="last_name" autoComplete="family-name" {...register('last_name')} className={`input ${field('last_name') ? 'border-error' : ''}`} />
            {field('last_name') && <p className="mt-1 text-xs text-error">{field('last_name')}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" autoComplete="email" {...register('email')} className={`input ${field('email') ? 'border-error' : ''}`} placeholder="you@yourshop.com" />
          {field('email') && <p className="mt-1 text-xs text-error">{field('email')}</p>}
        </div>

        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" type="password" autoComplete="new-password" {...register('password')} className={`input ${field('password') ? 'border-error' : ''}`} />
          <p className={`mt-1 text-xs ${field('password') ? 'text-error' : 'text-surface-400'}`}>
            {field('password') ?? 'At least 8 characters, with a letter and a number.'}
          </p>
        </div>

        <div>
          <label htmlFor="confirm" className="label">Confirm password</label>
          <input id="confirm" type="password" autoComplete="new-password" {...register('confirm')} className={`input ${field('confirm') ? 'border-error' : ''}`} />
          {field('confirm') && <p className="mt-1 text-xs text-error">{field('confirm')}</p>}
        </div>

        {mutation.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-error">
            {getApiErrorMessage(mutation.error, 'Could not create the account. Try again.')}
          </p>
        )}

        <button type="submit" disabled={mutation.isPending} className="btn-primary w-full py-3 text-base">
          {mutation.isPending ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-surface-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-800">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
