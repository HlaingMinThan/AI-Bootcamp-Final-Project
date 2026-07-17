import { Head, Link } from '@inertiajs/react';
import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function BillingCancel() {
    return (
        <>
            <Head title="Payment Cancelled" />
            <div className="flex h-full flex-1 flex-col items-center justify-center gap-4 p-4 text-center">
                <XCircle className="size-16 text-muted-foreground" />
                <h2 className="text-2xl font-semibold">Payment Cancelled</h2>
                <p className="text-muted-foreground">
                    Your payment was cancelled. No charges were made.
                </p>
                <Button asChild className="mt-4">
                    <Link href="/billing">Back to Billing</Link>
                </Button>
            </div>
        </>
    );
}
