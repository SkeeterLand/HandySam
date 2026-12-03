import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Invoice } from '@/lib/mongodb';
import { getInvoiceById } from '@/lib/mongodb';
import EmailVerifyForm from './EmailVerifyForm';

export default async function InvoicePage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ email?: string }>;
}) {
    const { id } = await params;
    const { email } = await searchParams;

    const invoice = await getInvoiceById(id);

    if (!invoice) {
        return (
            <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] flex items-center justify-center p-[24px]">
                <div className="text-center">
                    <h1 className="text-[32px] font-black tracking[-1px] text-fg">
                        Invoice Not Found
                    </h1>
                    <p className="text-muted mt-[8px]">
                        The invoice you requested doesn't exist.
                    </p>
                </div>
            </div>
        );
    }

    // Require the customer email in the URL so the link isn't trivially guessable
    const emailVerified = email && email.toLowerCase() === invoice.customerEmail.toLowerCase();

    const total = invoice.lineItems.reduce(
        (sum, item) => sum + item.amount,
        0,
    );

    return (
        <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] p-[24px]">
            <div className="max-w-[720px] mx-auto">
                {!emailVerified ? (
                    <EmailVerifyForm invoiceNumber={invoice.invoiceNumber} />
                ) : (
                    <InvoiceContent invoice={invoice} total={total} />
                )}
            </div>
        </div>
    );
}

function InvoiceContent({
    invoice,
    total,
}: {
    invoice: Invoice;
    total: number;
}) {
    return (
        <div className="mb-[32px]">
            <div className="flex items-center justify-between mb-[16px]">
                <div>
                    <span className="text-[12px] font-bold uppercase tracking-[1px] text-accent">
                        Invoice
                    </span>
                    <h1 className="text-[32px] font-black tracking[-1px] text-fg mt-[2px]">
                        #{invoice.invoiceNumber}
                    </h1>
                </div>
                <span
                    className={`inline-flex items-center gap-[6px] px-[8px] py-[3px] rounded-[6px] text-[11px] font-bold uppercase tracking-[0.5px] ${
                        invoice.status === 'paid'
                            ? 'bg-accent/10 text-accent border border-accent/30'
                            : 'bg-white/5 text-muted border border-white/10'
                    }`}
                >
                    {invoice.status === 'paid' ? '✓ Paid' : 'Unpaid'}
                </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px] text-[14px]">
                <div>
                    <p className="text-muted text-[12px] uppercase tracking-[0.5px] mb-[4px]">
                        From
                    </p>
                    <p className="text-fg font-semibold">Handy Sam</p>
                    <p className="text-muted text-[13px]">901-674-8876</p>
                </div>
                <div>
                    <p className="text-muted text-[12px] uppercase tracking-[0.5px] mb-[4px]">
                        Bill To
                    </p>
                    <p className="text-fg font-semibold">{invoice.customerName}</p>
                    <p className="text-muted text-[13px]">{invoice.customerEmail}</p>
                </div>
            </div>

            <div className="mt-[24px] border border-[var(--border)] rounded-[12px] overflow-hidden bg-card">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-[var(--bg-secondary)] border-b border-[var(--border)]">
                            <th className="px-[16px] py-[12px] text-[12px] font-bold uppercase tracking-[0.5px] text-muted">
                                Description
                            </th>
                            <th className="px-[16px] py-[12px] text-[12px] font-bold uppercase tracking-[0.5px] text-muted text-center">
                                Qty
                            </th>
                            <th className="px-[16px] py-[12px] text-[12px] font-bold uppercase tracking-[0.5px] text-muted text-right">
                                Rate
                            </th>
                            <th className="px-[16px] py-[12px] text-[12px] font-bold uppercase tracking-[0.5px] text-muted text-right">
                                Amount
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.lineItems.map((item) => (
                            <tr key={item.description} className="border-b border-[var(--border)] last:border-0">
                                <td className="px-[16px] py-[12px] text-fg">
                                    {item.description}
                                </td>
                                <td className="px-[16px] py-[12px] text-muted text-center">
                                    {item.quantity}
                                </td>
                                <td className="px-[16px] py-[12px] text-muted text-right">
                                    ${item.rate.toFixed(2)}
                                </td>
                                <td className="px-[16px] py-[12px] text-fg font-semibold text-right">
                                    ${item.amount.toFixed(2)}
                                </td>
                            </tr>
                        ))}
                        <tr className="bg-white/3 border-t border-[var(--border)]">
                            <td colSpan={3} className="px-[16px] py-[12px] text-muted">
                                Total
                            </td>
                            <td className="px-[16px] py-[12px] text-fg font-black text-right">
                                ${total.toFixed(2)}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {invoice.dueDate && (
                <p className="mt-[16px] text-[13px] text-muted">
                    Due: {invoice.dueDate}
                </p>
            )}

            {invoice.notes && (
                <div className="mt-[24px] border border-[var(--border)] rounded-[12px] p-[20px] bg-card">
                    <p className="text-[12px] font-bold uppercase tracking-[0.5px] text-muted mb-[10px]">
                        Notes
                    </p>
                    <div className="prose prose-invert text-[14px] leading-[1.7] text-fg max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{invoice.notes}</ReactMarkdown>
                    </div>
                </div>
            )}

            <Link
                href="/"
                className="mt-[32px] inline-block text-accent hover:text-accent-hover no-underline text-[14px] font-semibold"
            >
                ← Back to Handy Sam
            </Link>
        </div>
    );
}
