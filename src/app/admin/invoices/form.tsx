'use client';

import { useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { saveInvoiceAction } from '@/app/admin/invoices/actions';
import { Button } from '@/components/ui/Button';

type InvoiceFormMode = 'new' | 'edit';

interface LineItem {
    description: string;
    quantity: number;
    rate: number;
}

interface InvoiceFormProps {
    invoiceNumber: string;
    mode?: InvoiceFormMode;
    invoice?: {
        invoiceNumber: string;
        customerName: string;
        customerEmail: string;
        amount: number;
        status: 'unpaid' | 'paid';
        dueDate: string;
        lineItems: LineItem[];
        notes: string;
    } | null;
}

export default function InvoiceForm({
    invoiceNumber,
    mode = 'new',
    invoice = null,
}: InvoiceFormProps) {
    const [state, formAction, isPending] = useActionState(saveInvoiceAction, null);
    const router = useRouter();

    useEffect(() => {
        if (state?.ok) {
            router.push('/admin/invoices');
        }
    }, [state?.ok, router]);

    const isNew = mode === 'new';

    // Local state for line items (rows added one at a time)
    const [lineItems, setLineItems] = useState<LineItem[]>(
        invoice?.lineItems ?? [],
    );

    const calculatedAmount = lineItems.reduce(
        (sum, item) => sum + item.quantity * item.rate,
        0,
    );

    const addLineItem = () => {
        setLineItems([...lineItems, { description: '', quantity: 1, rate: 0 }]);
    };

    const removeLineItem = (index: number) => {
        setLineItems(lineItems.filter((_, i) => i !== index));
    };

    const updateLineItem = (index: number, field: keyof LineItem, value: string | number) => {
        const next = [...lineItems];
        next[index] = { ...next[index], [field]: value };
        setLineItems(next);
    };

    return (
        <div className="space-y-[32px]">
            <div className="flex items-center justify-between">
                <h1 className="text-[32px] font-black tracking[-1px] text-fg">
                    {isNew ? 'Add Invoice' : 'Edit Invoice'}
                </h1>
                <Link href="/admin/invoices" className="text-muted no-underline hover:text-fg">
                    ← Back to invoices
                </Link>
            </div>

            {state?.error && (
                <div className="p-[12px] rounded-[10px] border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
                    {state.error}
                </div>
            )}
            {state?.ok && (
                <div className="p-[12px] rounded-[10px] border border-accent/30 bg-accent/10 text-accent text-sm">
                    Invoice saved successfully.
                </div>
            )}

            <form action={formAction} className="space-y-[24px] max-w-[640px]">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px]">
                    <div className="space-y-[6px]">
                        <label className="block text-[13px] font-semibold text-muted uppercase tracking-[0.5px]">
                            Invoice #
                        </label>
                        <input
                            name="invoiceNumber"
                            defaultValue={invoiceNumber}
                            required
                            className="w-full px-[14px] py-[14px] bg-card border border-[var(--border)] rounded-[10px] text-fg font-mono focus:outline-none focus:border-accent transition-[border-color] duration-200"
                        />
                    </div>

                    <div className="space-y-[6px]">
                        <label className="block text-[13px] font-semibold text-muted uppercase tracking-[0.5px]">
                            Status
                        </label>
                        <select
                            name="status"
                            defaultValue={invoice?.status ?? 'unpaid'}
                            className="w-full px-[14px] py-[14px] bg-card border border-[var(--border)] rounded-[10px] text-fg focus:outline-none focus:border-accent cursor-pointer"
                        >
                            <option value="unpaid">Unpaid</option>
                            <option value="paid">Paid</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px]">
                    <TextField
                        label="Customer Name"
                        name="customerName"
                        defaultValue={invoice?.customerName ?? ''}
                        required
                    />
                    <TextField
                        label="Customer Email"
                        name="customerEmail"
                        type="email"
                        defaultValue={invoice?.customerEmail ?? ''}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px]">
                    <div className="space-y-[6px]">
                        <label className="block text-[13px] font-semibold text-muted uppercase tracking-[0.5px]">
                            Amount ($)
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            defaultValue={calculatedAmount.toFixed(2)}
                            readOnly
                            className="w-full px-[14px] py-[14px] bg-[#12121a] border border-[var(--border)] rounded-[10px] text-fg font-mono focus:outline-none"
                        />
                        <p className="text-[11px] text-muted m-0">
                            Auto-calculated from line items ({calculatedAmount.toFixed(2)})
                        </p>
                    </div>
                    <TextField
                        label="Due Date"
                        name="dueDate"
                        type="date"
                        defaultValue={invoice?.dueDate ?? ''}
                    />
                </div>

                {/* Line Items — dynamic rows */}
                <div className="space-y-[6px]">
                    <div className="flex items-center justify-between mb-[6px]">
                        <label className="block text-[13px] font-semibold text-muted uppercase tracking-[0.5px]">
                            Line Items
                        </label>
                        <button
                            type="button"
                            onClick={addLineItem}
                            className="text-xs font-bold text-accent hover:text-accent-hover no-underline flex items-center gap-[4px]"
                        >
                            + Add Item
                        </button>
                    </div>

                    <div className="space-y-[10px]">
                        {lineItems.map((item, i) => (
                            <div
                                key={i}
                                className="grid grid-cols-1 md:grid-cols-4 gap-[10px] mb-[6px] p-[12px] border border-[var(--border)] rounded-[10px] bg-white/3"
                            >
                                <input
                                    name="lineItems-description"
                                    value={item.description}
                                    onChange={(e) =>
                                        updateLineItem(i, 'description', e.target.value)
                                    }
                                    className="px-[14px] py-[14px] bg-card border border-[var(--border)] rounded-[10px] text-fg focus:outline-none focus:border-accent transition-[border-color] duration-200"
                                />
                                <input
                                    name="lineItems-quantity"
                                    type="number"
                                    step="1"
                                    min="0"
                                    value={String(item.quantity)}
                                    onChange={(e) =>
                                        updateLineItem(i, 'quantity', parseInt(e.target.value, 10) || 1)
                                    }
                                    className="px-[14px] py-[14px] bg-card border border-[var(--border)] rounded-[10px] text-fg focus:outline-none focus:border-accent transition-[border-color] duration-200"
                                />
                                <input
                                    name="lineItems-rate"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={String(item.rate)}
                                    onChange={(e) =>
                                        updateLineItem(i, 'rate', parseFloat(e.target.value) || 0)
                                    }
                                    className="px-[14px] py-[14px] bg-card border border-[var(--border)] rounded-[10px] text-fg focus:outline-none focus:border-accent transition-[border-color] duration-200"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeLineItem(i)}
                                    className="self-end mt-[20px] text-[11px] font-bold text-red-400 hover:text-red-300 no-underline"
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>

                    {lineItems.length === 0 && (
                        <p className="text-[11px] text-muted m-0">
                            No line items yet. Click "+ Add Item" to add one.
                        </p>
                    )}
                </div>

                <div className="space-y-[6px]">
                    <label className="block text-[13px] font-semibold text-muted uppercase tracking-[0.5px]">
                        Notes (markdown)
                    </label>
                    <textarea
                        name="notes"
                        defaultValue={invoice?.notes ?? ''}
                        rows={4}
                        className="w-full px-[14px] py-[14px] bg-card border border-[var(--border)] rounded-[10px] text-fg focus:outline-none focus:border-accent transition-[border-color] duration-200"
                    />
                </div>

                <div className="flex gap-[12px]">
                    <Button type="submit" disabled={isPending} variant="accent">
                        {isPending ? 'Saving...' : 'Save Invoice'}
                    </Button>
                </div>
            </form>
        </div>
    );
}

function TextField({
    label,
    name,
    defaultValue,
    required,
    type,
    placeholder,
    showSaveIcon = true,
    step,
    min,
}: {
    label: string;
    name: string;
    defaultValue: string;
    required?: boolean;
    type?: string;
    placeholder?: string;
    showSaveIcon?: boolean;
    step?: string;
    min?: string;
}) {
    return (
        <div className="space-y-[6px]">
            <label className="block text-[13px] font-semibold text-muted uppercase tracking-[0.5px]">
                {label}
            </label>
            <input
                type={type ?? 'text'}
                name={name}
                defaultValue={defaultValue}
                placeholder={placeholder}
                required={required}
                step={step}
                min={min}
                className="w-full px-[14px] py-[14px] bg-card border border-[var(--border)] rounded-[10px] text-fg focus:outline-none focus:border-accent transition-[border-color] duration-200"
            />
        </div>
    );
}
