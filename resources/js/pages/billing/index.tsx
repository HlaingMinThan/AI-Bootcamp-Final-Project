import { Head, Link, router } from '@inertiajs/react';
import { CreditCard, Sparkles, Zap } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Package = {
    key: string;
    name: string;
    credits: number;
    price_cents: number;
    currency: string;
};

type Props = {
    packages: Package[];
    creditBalance: number;
};

const packageIcons: Record<string, React.ElementType> = {
    starter: Zap,
    pro: Sparkles,
    agency: CreditCard,
};

function formatPrice(cents: number): string {
    return `$${(cents / 100).toFixed(2)}`;
}

export default function BillingIndex({ packages, creditBalance }: Props) {
    const [purchasing, setPurchasing] = useState<string | null>(null);

    function handlePurchase(packageKey: string) {
        setPurchasing(packageKey);
        router.post(
            '/billing/checkout',
            { package: packageKey },
            {
                onFinish: () => setPurchasing(null),
            },
        );
    }

    return (
        <>
            <Head title="Billing" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">Buy Credits</h2>
                        <p className="text-sm text-muted-foreground">
                            Purchase credit packages to generate AI content.
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-muted-foreground">Current Balance</p>
                        <p className="text-2xl font-bold">{creditBalance} credits</p>
                    </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {packages.map((pkg) => {
                        const Icon = packageIcons[pkg.key] || Zap;
                        const pricePerCredit = (pkg.price_cents / pkg.credits / 100).toFixed(2);
                        const isPopular = pkg.key === 'pro';

                        return (
                            <div
                                key={pkg.key}
                                className={`relative flex flex-col justify-between rounded-xl border p-6 transition-shadow hover:shadow-md ${
                                    isPopular
                                        ? 'border-primary shadow-sm'
                                        : 'border-sidebar-border/70 dark:border-sidebar-border'
                                }`}
                            >
                                {isPopular && (
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-xs font-medium text-primary-foreground">
                                        Most Popular
                                    </div>
                                )}
                                <div>
                                    <div className="flex items-center gap-2">
                                        <Icon className="size-5 text-primary" />
                                        <h3 className="text-lg font-semibold">{pkg.name}</h3>
                                    </div>
                                    <div className="mt-4">
                                        <span className="text-3xl font-bold">{formatPrice(pkg.price_cents)}</span>
                                    </div>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {pkg.credits} credits &middot; ${pricePerCredit}/credit
                                    </p>
                                </div>
                                <Button
                                    className="mt-6 w-full"
                                    variant={isPopular ? 'default' : 'outline'}
                                    disabled={purchasing !== null}
                                    onClick={() => handlePurchase(pkg.key)}
                                >
                                    {purchasing === pkg.key ? 'Redirecting...' : 'Purchase'}
                                </Button>
                            </div>
                        );
                    })}
                </div>

                <div className="text-center">
                    <Link
                        href="/billing/transactions"
                        className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                        View transaction history
                    </Link>
                </div>
            </div>
        </>
    );
}
