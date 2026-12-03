import Link from 'next/link';
import { getInvoiceById } from '@/lib/mongodb';
import InvoiceForm from '../form';

export default async function AdminInvoiceEditPage({
    params,
}: {
    params: Promise<{ invoiceNumber: string }>;
}) {
    const { invoiceNumber } = await params;
    const invoice = await getInvoiceById(invoiceNumber);

    if (!invoice) {
        return (
            <div className="space-y-[32px]">
                <h1 className="text-[32px] font-black tracking[-1px] text-fg">
                    Invoice Not Found
                </h1>
                <Link href="/admin/invoices" className="text-muted no-underline hover:text-fg">
                    ← Back to invoices
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-[32px]">
            <div className="flex items-center justify-between">
                <h1 className="text-[32px] font-black tracking[-1px] text-fg">
                    Edit Invoice
                </h1>
                <Link href="/admin/invoices" className="text-muted no-underline hover:text-fg">
                    ← Back to invoices
                </Link>
            </div>

            <InvoiceForm
                invoiceNumber={invoice.invoiceNumber}
                mode="edit"
                invoice={invoice}
            />
        </div>
    );
}
