import Link from 'next/link';
import { getNextInvoiceNumber } from '@/lib/mongodb';
import InvoiceForm from '../form';

export default async function NewInvoicePage() {
    const invoiceNumber = await getNextInvoiceNumber();

    return (
        <div className="space-y-[32px]">
            <div className="flex items-center justify-between">
                <h1 className="text-[32px] font-black tracking[-1px] text-fg">
                    Add Invoice
                </h1>
                <Link href="/admin/invoices" className="text-muted no-underline hover:text-fg">
                    ← Back to invoices
                </Link>
            </div>

            <InvoiceForm invoiceNumber={invoiceNumber} />
        </div>
    );
}
