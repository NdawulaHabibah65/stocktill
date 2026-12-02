import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { login } from '../api/auth';
import { homePathFor } from '../lib/redirect';
import { AuthShell } from '../components/AuthShell';
import { getApiErrorMessage } from '../../../shared/http/errors';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginPage() {
  const location = useLocation();
  const justRegistered = (location.state as { registered?: string } | null)?.registered;
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  const mutation = useMutation({
    mutationFn: (data: LoginFormData) => login(data),
    onSuccess: (user) => {
      window.location.href = homePathFor(user);
    },
  });

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to open your till.">
      {justRegistered && (
        <p role="status" className="mb-5 rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-700">
          {justRegistered}
        </p>
      )}
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-5" noValidate>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            {...register('email')}
            className={`input ${errors.email ? 'border-error' : ''}`}
            placeholder="you@yourshop.com"
          />
          {errors.email && <p className="mt-1 text-xs text-error">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="password" className="label">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              {...register('password')}
              className={`input pr-16 ${errors.password ? 'border-error' : ''}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 px-3 text-xs font-semibold text-primary-600 hover:text-primary-800"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-error">{errors.password.message}</p>}
        </div>

        {mutation.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-error">
            {getApiErrorMessage(mutation.error, 'Could not sign in. Check your email and password.')}
          </p>
        )}

        <button type="submit" disabled={mutation.isPending} className="btn-primary w-full py-3 text-base">
          {mutation.isPending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-surface-500">
        New to StockTill?{' '}
        <Link to="/signup" className="font-semibold text-primary-600 hover:text-primary-800">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
