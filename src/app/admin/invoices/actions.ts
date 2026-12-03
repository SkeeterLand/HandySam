'use server';

import { Resend } from 'resend';
import { isAdmin } from '@/lib/admin';
import {
    saveInvoice,
    markInvoicePaid,
    deleteInvoice,
    getInvoiceById,
    getAllInvoices,
    getNextInvoiceNumber,
} from '@/lib/mongodb';

export async function saveInvoiceAction(
    _prevState: { ok: boolean; error: string | null } | null,
    formData: FormData
): Promise<{ ok: boolean; error: string | null }> {
    const authorized = await isAdmin();
    if (!authorized) {
        return { ok: false, error: 'Unauthorized' };
    }

    try {
        const raw = Object.fromEntries(formData.entries());

        // Parse line items from duplicate-named fields:
        // lineItems-0-description, lineItems-0-quantity, lineItems-0-rate, etc.
        const descriptions = (formData.getAll('lineItems-description') as string[]).filter(Boolean);
        const quantities = formData.getAll('lineItems-quantity') as string[];
        const rates = formData.getAll('lineItems-rate') as string[];

        const lineItems = descriptions.map((desc, i) => {
            const quantity = parseInt(quantities[i], 10) || 1;
            const rateNum = parseFloat(rates[i]) || 0;
            return {
                description: desc.trim(),
                quantity,
                rate: rateNum,
                amount: quantity * rateNum,
            };
        });

        const result = await saveInvoice({
            invoiceNumber: String(raw.invoiceNumber ?? ''),
            customerName: String(raw.customerName ?? ''),
            customerEmail: String(raw.customerEmail ?? ''),
            amount: parseFloat(String(raw.amount ?? '0')) || 0,
            status: (String(raw.status ?? 'unpaid') as 'unpaid' | 'paid'),
            dueDate: String(raw.dueDate ?? ''),
            lineItems,
            notes: String(raw.notes ?? ''),
        });

        if (!result.ok) {
            return { ok: false, error: result.error };
        }

        const savedInvoiceNumber = result.invoiceNumber ?? String(raw.invoiceNumber ?? '');

        // Send the invoice link to the customer via Resend
        try {
            await sendInvoiceEmail({
                to: String(raw.customerEmail ?? ''),
                customerName: String(raw.customerName ?? ''),
                invoiceNumber: savedInvoiceNumber,
                amount: parseFloat(String(raw.amount ?? '0')) || 0,
                dueDate: String(raw.dueDate ?? ''),
                notes: String(raw.notes ?? ''),
                lineItems,
            });
        } catch (err) {
            // Don't fail the save if the email fails
            console.error('Failed to send invoice email:', err);
        }

        return { ok: true, error: null };
    } catch (err) {
        console.error('Failed to save invoice:', err);
        return { ok: false, error: 'Failed to save invoice' };
    }
}

async function sendInvoiceEmail({
    to,
    customerName,
    invoiceNumber,
    amount,
    dueDate,
    notes,
    lineItems,
}: {
    to: string;
    customerName: string;
    invoiceNumber: string;
    amount: number;
    dueDate: string;
    notes: string;
    lineItems: Array<{ description: string; quantity: number; rate: number; amount: number }>;
}) {
    if (!process.env.RESEND_API_KEY) {
        throw new Error('Missing RESEND_API_KEY');
    }
    if (!to) return;

    const resend = new Resend(process.env.RESEND_API_KEY);

    const itemsHtml = lineItems
        .map(
            (item) => `
            <tr>
                <td style="padding:6px 8px;border-bottom:1px solid #2a2a3a">${item.description}</td>
                <td style="padding:6px 8px;border-bottom:1px solid #2a2a3a;text-align:center">${item.quantity}</td>
                <td style="padding:6px 8px;border-bottom:1px solid #2a2a3a;text-align:right">$${item.rate.toFixed(2)}</td>
                <td style="padding:6px 8px;border-bottom:1px solid #2a2a3a;text-align:right">$${item.amount.toFixed(2)}</td>
            </tr>
        `,
        )
        .join('') || '<tr><td colspan="4" style="padding:6px 8px;color:#6b6b80">No line items</td></tr>';

    await resend.emails.send({
        from: 'Handy Sam <onboarding@resend.dev>',
        to: [to],
        subject: `Your invoice ${invoiceNumber} from Handy Sam`,
        html: `
            <div style="font-family:Inter,Segoe UI,sans-serif;background:#0a0a0f;color:#e8e8f0;padding:24px">
                <h2 style="margin:0 0 16px;font-size:24px;font-weight:900">Invoice ${invoiceNumber}</h2>
                <p style="margin:0 0 16px;color:#6b6b80">Hi ${customerName || 'there'},</p>
                <p style="margin:0 0 24px;color:#e8e8f0">
                    Your invoice is ready. You can view it online at:
                </p>
                <a href="${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://handysam.com'}/invoice/${invoiceNumber}?email=${encodeURIComponent(to)}" style="color:#f59e0b;font-weight:bold">View Invoice</a>
                <table style="width:100%;border-collapse:collapse;margin:24px 0">
                    <thead>
                        <tr style="color:#6b6b80;font-size:12px;text-transform:uppercase">
                            <th style="padding:6px 8px;text-align:left">Description</th>
                            <th style="padding:6px 8px;text-align:center">Qty</th>
                            <th style="padding:6px 8px;text-align:right">Rate</th>
                            <th style="padding:6px 8px;text-align:right">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHtml}
                    </tbody>
                </table>
                <p style="margin:0 0 8px;color:#6b6b80;font-size:12px;text-align:right">Total: $${amount.toFixed(2)}</p>
                ${dueDate ? `<p style="margin:0 0 8px;color:#6b6b80;font-size:12px">Due: ${dueDate}</p>` : ''}
                ${notes ? `<p style="margin:0 0 8px;color:#6b6b80;font-size:12px">Notes: ${notes}</p>` : ''}
                <p style="margin:0;color:#6b6b80;font-size:12px">Thank you for your business — Handy Sam</p>
            </div>
        `,
    });
}

export async function removeInvoiceAction(formData: FormData): Promise<void> {
    const authorized = await isAdmin();
    if (!authorized) return;

    const invoiceNumber = formData.get('invoiceNumber') as string;
    await deleteInvoice(invoiceNumber);
}

export async function markInvoicePaidAction(formData: FormData): Promise<void> {
    const authorized = await isAdmin();
    if (!authorized) return;

    const invoiceNumber = formData.get('invoiceNumber') as string;
    await markInvoicePaid(invoiceNumber);
}

export async function getInvoicesForAdmin() {
    const authorized = await isAdmin();
    if (!authorized) return [];
    return getAllInvoices();
}
