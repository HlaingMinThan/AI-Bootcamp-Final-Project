import { Head, Link } from '@inertiajs/react';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
    creditBalance: number;
};

export default function BillingSuccess({ creditBalance }: Props) {
    return (
        <>
            <Head title="Payment Successful" />
            <div className="flex h-full flex-1 flex-col items-center justify-center gap-4 p-4 text-center">
                <CheckCircle className="size-16 text-green-500" />
                <h2 className="text-2xl font-semibold">Payment Successful!</h2>
                <p className="text-muted-foreground">
                    Your credits have been added to your account.
                </p>
                <p className="text-lg font-medium">
                    Current Balance: <span className="text-primary">{creditBalance} credits</span>
                </p>
                <div className="mt-4 flex gap-3">
                    <Button asChild>
                        <Link href="/dashboard">Go to Dashboard</Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href="/billing">Buy More Credits</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
