'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

interface EmailVerifyFormProps {
    invoiceNumber: string;
}

export default function EmailVerifyForm({ invoiceNumber }: EmailVerifyFormProps) {
    const [error, setError] = useState<string | null>(null);

    return (
        <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] flex items-center justify-center p-[24px]">
            <div className="max-w-[400px] w-full">
                <h1 className="text-[32px] font-black tracking[-1px] text-fg mb-[8px]">
                    Verify Email
                </h1>
                <p className="text-muted mb-[24px]">
                    Enter the email address on this invoice to view it.
                </p>
                {error && (
                    <div className="p-[10px] rounded-[10px] border border-red-500/30 bg-red-500/10 text-red-400 text-sm mb-[16px]">
                        {error}
                    </div>
                )}
                <form
                    action={`/invoice/${invoiceNumber}`}
                    method="GET"
                    className="space-y-[12px]"
                    onSubmit={(e) => {
                        const emailInput = e.currentTarget.elements.namedItem('email') as HTMLInputElement | null;
                        if (!emailInput?.value) {
                            e.preventDefault();
                            setError('Please enter an email address.');
                        }
                    }}
                >
                    <div className="space-y-[6px]">
                        <label className="block text-[13px] font-semibold text-muted uppercase tracking-[0.5px]">
                            Email Address
                        </label>
                        <input
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            className="w-full px-[14px] py-[14px] bg-card border border-[var(--border)] rounded-[10px] text-fg focus:outline-none focus:border-accent"
                        />
                    </div>
                    <Button type="submit" variant="accent">
                        View Invoice
                    </Button>
                </form>
                <p className="text-[13px] text-muted mt-[16px]">
                    Not sure which email you used? Contact Handy Sam at 901-674-8876.
                </p>
            </div>
        </div>
    );
}
