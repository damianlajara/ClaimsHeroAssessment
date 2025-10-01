import { cn } from '@/lib/utils';
import api from '@/service/client';
import { useUserStore } from '@/store/userStore';
import { LoginRequestBody, LoginResponseData } from '@/types/api';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';

type Inputs = LoginRequestBody;

export default function Home() {
  const navigate = useNavigate();
  const session = useUserStore((state) => state.user?.session);
  const setUser = useUserStore((state) => state.setUser);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (session) {
      navigate('/chat');
    }
  }, [session, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm<Inputs>({
    mode: 'onChange',
  });

  const onSubmit: SubmitHandler<Inputs> = async ({
    username,
    password,
  }: Inputs) => {
    try {
      setError('');

      const res = await api.post<LoginResponseData>('user/login', {
        username,
        password,
      });

      if (res.status === 'success') {
        setUser({
          id: res.data.id,
          username: res.data.username,
          session: res.data.session,
          isNew: res.data.isNew,
        });
        navigate('/chat');
      } else {
        setError(res.message || 'Login failed');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError(
        err?.response?.data?.message || 'An error occurred during login',
      );
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 space-y-6">
        <h2 className="text-3xl font-bold text-center">Login</h2>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <input
              className="w-full px-4 py-2 border border-slate-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              type="text"
              placeholder="Username"
              {...register('username', {
                required: 'Username is required',
                minLength: {
                  value: 3,
                  message: 'Username must be at least 3 characters',
                },
              })}
            />
            {errors.username && (
              <span className="text-red-500 text-sm">
                {errors.username.message}
              </span>
            )}
          </div>

          <div>
            <input
              className="w-full px-4 py-2 border border-slate-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              type="password"
              placeholder="Password"
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters',
                },
              })}
            />
            {errors.password && (
              <span className="text-red-500 text-sm">
                {errors.password.message}
              </span>
            )}
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center">{error}</div>
          )}

          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className={cn(
              'w-full px-4 py-2 rounded-md transition-colors',
              'bg-blue-600 text-white font-medium',
              'hover:bg-blue-700',
              (!isValid || isSubmitting) &&
                'bg-gray-400 cursor-not-allowed hover:bg-gray-400',
            )}
          >
            {isSubmitting ? 'Loading...' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
