import { Head, Link, router } from '@inertiajs/react';
import { ArrowDownCircle, ArrowUpCircle, RefreshCw, Wrench } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Transaction = {
    id: number;
    type: 'purchase' | 'consumption' | 'adjustment' | 'refund';
    amount: number;
    balance_before: number;
    balance_after: number;
    description: string;
    created_at: string;
    user?: {
        id: number;
        name: string;
        email: string;
    };
};

type PaginatedData<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    next_page_url: string | null;
    prev_page_url: string | null;
};

type Props = {
    transactions: PaginatedData<Transaction>;
    filters: {
        type: string;
    };
};

const typeConfig: Record<
    Transaction['type'],
    { icon: React.ElementType; label: string; color: string; sign: string }
> = {
    purchase: { icon: ArrowDownCircle, label: 'Purchase', color: 'text-green-500', sign: '+' },
    consumption: { icon: ArrowUpCircle, label: 'Consumption', color: 'text-red-500', sign: '-' },
    adjustment: { icon: Wrench, label: 'Adjustment', color: 'text-blue-500', sign: '' },
    refund: { icon: RefreshCw, label: 'Refund', color: 'text-amber-500', sign: '+' },
};

const typeOptions = [
    { value: '', label: 'All Types' },
    { value: 'purchase', label: 'Purchases' },
    { value: 'consumption', label: 'Consumptions' },
    { value: 'adjustment', label: 'Adjustments' },
    { value: 'refund', label: 'Refunds' },
];

function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function AdminTransactionsIndex({ transactions: paginated, filters }: Props) {
    const [typeFilter, setTypeFilter] = useState(filters.type);

    function handleFilter(type: string) {
        setTypeFilter(type);
        router.get('/admin/transactions', { type: type || undefined }, { preserveState: true });
    }

    return (
        <>
            <Head title="Admin - Transactions" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">All Transactions</h2>
                        <p className="text-sm text-muted-foreground">
                            Credit transactions across all users.
                        </p>
                    </div>
                    <p className="text-sm text-muted-foreground">{paginated.total} transactions</p>
                </div>

                <div className="flex gap-2">
                    {typeOptions.map((opt) => (
                        <Button
                            key={opt.value}
                            variant={typeFilter === opt.value ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handleFilter(opt.value)}
                        >
                            {opt.label}
                        </Button>
                    ))}
                </div>

                {paginated.data.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
                        <p className="text-lg font-medium text-muted-foreground">No transactions found</p>
                    </div>
                ) : (
                    <>
                        <div className="rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-sidebar-border/70 text-left text-muted-foreground dark:border-sidebar-border">
                                        <th className="px-4 py-3 font-medium">User</th>
                                        <th className="px-4 py-3 font-medium">Type</th>
                                        <th className="px-4 py-3 font-medium">Description</th>
                                        <th className="px-4 py-3 font-medium text-right">Amount</th>
                                        <th className="px-4 py-3 font-medium text-right">Balance After</th>
                                        <th className="px-4 py-3 font-medium text-right">Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginated.data.map((tx) => {
                                        const config = typeConfig[tx.type];
                                        const Icon = config.icon;
                                        return (
                                            <tr
                                                key={tx.id}
                                                className="border-b border-sidebar-border/70 last:border-0 dark:border-sidebar-border"
                                            >
                                                <td className="px-4 py-3">
                                                    {tx.user ? (
                                                        <Link
                                                            href={`/admin/users/${tx.user.id}`}
                                                            className="font-medium text-primary hover:underline"
                                                        >
                                                            {tx.user.name}
                                                        </Link>
                                                    ) : (
                                                        <span className="text-muted-foreground">—</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <Icon className={`size-4 ${config.color}`} />
                                                        <span>{config.label}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {tx.description}
                                                </td>
                                                <td className={`px-4 py-3 text-right font-medium ${config.color}`}>
                                                    {config.sign}{Math.abs(tx.amount)}
                                                </td>
                                                <td className="px-4 py-3 text-right">{tx.balance_after}</td>
                                                <td className="px-4 py-3 text-right text-muted-foreground">
                                                    {formatDate(tx.created_at)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {paginated.last_page > 1 && (
                            <div className="flex items-center justify-between text-sm">
                                <p className="text-muted-foreground">
                                    Page {paginated.current_page} of {paginated.last_page}
                                </p>
                                <div className="flex gap-2">
                                    {paginated.prev_page_url && (
                                        <Link
                                            href={paginated.prev_page_url}
                                            className="rounded-md border px-3 py-1.5 transition-colors hover:bg-accent"
                                        >
                                            Previous
                                        </Link>
                                    )}
                                    {paginated.next_page_url && (
                                        <Link
                                            href={paginated.next_page_url}
                                            className="rounded-md border px-3 py-1.5 transition-colors hover:bg-accent"
                                        >
                                            Next
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </>
    );
}
