import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { getInvoicesForAdmin } from './actions';
import DeleteInvoiceButton from './DeleteInvoiceButton';


export default async function AdminInvoicesList() {
    const invoices = await getInvoicesForAdmin();

    return (
        <div className="space-y-[32px]">
            <div className="flex items-center justify-between">
                <h1 className="text-[32px] font-black tracking[-1px] text-fg">
                    Invoices
                </h1>
                <Link href="/admin/invoices/new">
                    <Button variant="accent" size="sm">Add Invoice</Button>
                </Link>
            </div>

            {invoices.length === 0 && (
                <p className="text-muted">No invoices found.</p>
            )}

            <table className="w-full border-collapse border border-[var(--border)] rounded-[12px] overflow-hidden">
                <thead>
                    <tr className="bg-[var(--bg-secondary)]">
                        <th className="text-left px-[16px] py-[14px] text-[13px] font-bold uppercase tracking-[0.5px] text-muted border-b border-[var(--border)]">
                            Invoice #
                        </th>
                        <th className="text-left px-[16px] py-[14px] text-[13px] font-bold uppercase tracking-[0.5px] text-muted border-b border-[var(--border)]">
                            Customer
                        </th>
                        <th className="text-left px-[16px] py-[14px] text-[13px] font-bold uppercase tracking-[0.5px] text-muted border-b border-[var(--border)]">
                            Email
                        </th>
                        <th className="text-right px-[16px] py-[14px] text-[13px] font-bold uppercase tracking-[0.5px] text-muted border-b border-[var(--border)]">
                            Amount
                        </th>
                        <th className="text-left px-[16px] py-[14px] text-[13px] font-bold uppercase tracking-[0.5px] text-muted border-b border-[var(--border)]">
                            Due
                        </th>
                        <th className="text-left px-[16px] py-[14px] text-[13px] font-bold uppercase tracking-[0.5px] text-muted border-b border-[var(--border)]">
                            Status
                        </th>
                        <th className="text-left px-[16px] py-[14px] text-[13px] font-bold uppercase tracking-[0.5px] text-muted border-b border-[var(--border)]">
                            Actions
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {invoices.map((inv) => (
                        <tr key={inv.invoiceNumber} className="border-b border-[var(--border)] last:border-0">
                            <td className="px-[16px] py-[14px] text-fg font-[monospace]">
                                {inv.invoiceNumber}
                            </td>
                            <td className="px-[16px] py-[14px] text-fg">
                                {inv.customerName}
                            </td>
                            <td className="px-[16px] py-[14px] text-muted text-[13px]">
                                {inv.customerEmail}
                            </td>
                            <td className="px-[16px] py-[14px] text-right text-fg">
                                ${inv.amount.toFixed(2)}
                            </td>
                            <td className="px-[16px] py-[14px] text-[13px] text-muted">
                                {inv.dueDate || '—'}
                            </td>
                            <td className="px-[16px] py-[14px]">
                                <span
                                    className={`inline-flex items-center gap-[6px] px-[8px] py-[3px] rounded-[6px] text-[11px] font-bold uppercase tracking-[0.5px] ${
                                        inv.status === 'paid'
                                            ? 'bg-accent/10 text-accent border border-accent/30'
                                            : 'bg-white/5 text-muted border border-white/10'
                                    }`}
                                >
                                    {inv.status === 'paid' ? '✓ Paid' : 'Unpaid'}
                                </span>
                            </td>
                            <td className="px-[16px] py-[14px]">
                                <div className="flex gap-[10px]">
                                    <Link
                                        href={`/invoice/${inv.invoiceNumber}?email=${encodeURIComponent(inv.customerEmail)}`}
                                        className="text-accent hover:text-accent-hover no-underline text-[13px] font-semibold"
                                    >
                                        View
                                    </Link>
                                    <Link
                                        href={`/admin/invoices/${inv.invoiceNumber}`}
                                        className="text-[13px] font-semibold hover:text-fg no-underline"
                                    >
                                        Edit
                                    </Link>
                                    <DeleteInvoiceButton invoiceNumber={inv.invoiceNumber} />
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
