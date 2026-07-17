import { Head, Link } from '@inertiajs/react';
import { ArrowDownCircle, ArrowUpCircle, RefreshCw, Wrench } from 'lucide-react';

type Transaction = {
    id: number;
    type: 'purchase' | 'consumption' | 'adjustment' | 'refund';
    amount: number;
    balance_after: number;
    description: string;
    created_at: string;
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
    creditBalance: number;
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

function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function Transactions({ transactions: paginated, creditBalance }: Props) {
    return (
        <>
            <Head title="Transaction History" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">Transaction History</h2>
                        <p className="text-sm text-muted-foreground">
                            Your credit purchase and usage history.
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-muted-foreground">Current Balance</p>
                        <p className="text-2xl font-bold">{creditBalance} credits</p>
                    </div>
                </div>

                {paginated.data.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
                        <p className="text-lg font-medium text-muted-foreground">No transactions yet</p>
                        <p className="text-sm text-muted-foreground">
                            Purchase credits to get started.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-sidebar-border/70 text-left text-muted-foreground dark:border-sidebar-border">
                                        <th className="px-4 py-3 font-medium">Type</th>
                                        <th className="px-4 py-3 font-medium">Description</th>
                                        <th className="px-4 py-3 font-medium text-right">Amount</th>
                                        <th className="px-4 py-3 font-medium text-right">Balance</th>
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
                                                <td className="px-4 py-3 text-right">
                                                    {tx.balance_after}
                                                </td>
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
                                    Page {paginated.current_page} of {paginated.last_page} ({paginated.total} transactions)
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
