'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { adminLogin } from '@/app/admin/actions';
import { Button } from '@/components/ui/Button';

export default function AdminLogin() {
    const [error, setError] = useState<string | null>(null);
    const [isPending, setIsPending] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsPending(true);
        setError(null);

        const formData = new FormData(e.currentTarget as HTMLFormElement);
        const result = await adminLogin(null, formData);

        setIsPending(false);
        if (result.ok) {
            router.push('/admin');
        } else {
            setError(result.error);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] flex items-center justify-center p-[24px]">
            <div className="max-w-[400px] w-full">
                <div className="border border-[var(--border)] rounded-[16px] p-[32px] bg-card">
                    <h1 className="text-[32px] font-black tracking[-1px] text-fg mb-[8px]">
                        Admin Login
                    </h1>
                    <p className="text-muted mb-[24px]">
                        Enter the admin password to access Handy Sam admin.
                    </p>
                    {error && (
                        <div className="p-[10px] rounded-[10px] border border-red-500/30 bg-red-500/10 text-red-400 text-sm mb-[16px]">
                            {error}
                        </div>
                    )}
                    <form onSubmit={handleSubmit} className="space-y-[16px]">
                        <div className="space-y-[6px]">
                            <label className="block text-[13px] font-semibold text-muted uppercase tracking-[0.5px]">
                                Password
                            </label>
                            <input
                                name="password"
                                type="password"
                                required
                                autoComplete="current-password"
                                className="w-full px-[14px] py-[14px] bg-card border border-[var(--border)] rounded-[10px] text-fg focus:outline-none focus:border-accent transition-[border-color] duration-200"
                            />
                        </div>
                        <Button type="submit" disabled={isPending} variant="accent" className="w-full">
                            {isPending ? 'Signing in...' : 'Sign In'}
                        </Button>
                    </form>
                    <p className="mt-[16px] text-[13px] text-muted text-center">
                        Not sure of the password? Check your .env.local ADMIN_PASSWORD_HASH.
                    </p>
                </div>
                <p className="mt-[16px] text-center text-[13px] text-muted">
                    <Link href="/" className="text-accent hover:text-accent-hover no-underline">
                        ← Back to Handy Sam
                    </Link>
                </p>
            </div>
        </div>
    );
}
