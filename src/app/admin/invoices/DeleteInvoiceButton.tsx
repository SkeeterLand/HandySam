'use client';

import { useRouter } from 'next/navigation';
import { removeInvoiceAction } from '@/app/admin/invoices/actions';
import { useState } from 'react';

interface DeleteInvoiceButtonProps {
    invoiceNumber: string;
}

export default function DeleteInvoiceButton({ invoiceNumber }: DeleteInvoiceButtonProps) {
    const router = useRouter();
    const [isPending, setIsPending] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!confirm(`Delete invoice ${invoiceNumber}?`)) return;

        setIsPending(true);
        await removeInvoiceAction(new FormData(e.currentTarget as HTMLFormElement));
        setIsPending(false);
        router.refresh();
    };

    return (
        <form onSubmit={handleSubmit} className="ml-[auto]">
            <input type="hidden" name="invoiceNumber" value={invoiceNumber} />
            <button
                type="submit"
                disabled={isPending}
                className="text-red-400 hover:text-red-300 no-underline text-[13px] font-semibold"
            >
                {isPending ? 'Deleting...' : 'Delete'}
            </button>
        </form>
    );
}
