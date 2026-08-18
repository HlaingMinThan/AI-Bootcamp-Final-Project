import { Head, router, usePage } from '@inertiajs/react';
import { ArrowDownCircle, ArrowLeft, ArrowUpCircle, CheckCircle, Clock, Eye, Minus, Plus, RefreshCw, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

type UserData = {
    id: number;
    name: string;
    email: string;
    credit_balance: number;
    is_admin: boolean;
    generations_count: number;
    created_at: string;
};

type Generation = {
    id: number;
    content_type: string;
    output_language: string;
    user_prompt: string;
    status: string;
    created_at: string;
    tone?: { id: number; name: string } | null;
};

type Transaction = {
    id: number;
    type: 'purchase' | 'consumption' | 'adjustment' | 'refund';
    amount: number;
    balance_after: number;
    description: string;
    created_at: string;
};

type Props = {
    user: UserData;
    recentGenerations: Generation[];
    recentTransactions: Transaction[];
};

const contentTypeLabels: Record<string, string> = {
    facebook_post: 'Facebook Post',
    tiktok_script: 'TikTok Script',
    marketing_copy: 'Marketing Copy',
    caption: 'Caption',
    blog_post: 'Blog Post',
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

export default function AdminUserShow({ user, recentGenerations, recentTransactions }: Props) {
    const { flash } = usePage<{ flash: { success?: string; error?: string } }>().props;
    const [showAdjustDialog, setShowAdjustDialog] = useState(false);
    const [adjustAmount, setAdjustAmount] = useState('');
    const [adjustReason, setAdjustReason] = useState('');
    const [adjusting, setAdjusting] = useState(false);
    const [adjustErrors, setAdjustErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash]);

    function handleAdjust() {
        setAdjusting(true);
        setAdjustErrors({});
        router.post(`/admin/users/${user.id}/credits`, {
            amount: parseInt(adjustAmount),
            reason: adjustReason,
        }, {
            onSuccess: () => {
                setShowAdjustDialog(false);
                setAdjustAmount('');
                setAdjustReason('');
            },
            onError: (errors) => {
                setAdjustErrors(errors);
            },
            onFinish: () => setAdjusting(false),
        });
    }

    return (
        <>
            <Head title={`Admin - ${user.name}`} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="sm" asChild>
                            <a href="/admin/users">
                                <ArrowLeft className="size-4" />
                            </a>
                        </Button>
                        <div>
                            <h2 className="text-xl font-semibold">{user.name}</h2>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setShowAdjustDialog(true)}>
                        Adjust Credits
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-xl border border-sidebar-border/70 p-5 dark:border-sidebar-border">
                        <p className="text-sm font-medium text-muted-foreground">Credit Balance</p>
                        <p className="mt-1 text-2xl font-bold">{user.credit_balance}</p>
                    </div>
                    <div className="rounded-xl border border-sidebar-border/70 p-5 dark:border-sidebar-border">
                        <p className="text-sm font-medium text-muted-foreground">Total Generations</p>
                        <p className="mt-1 text-2xl font-bold">{user.generations_count}</p>
                    </div>
                    <div className="rounded-xl border border-sidebar-border/70 p-5 dark:border-sidebar-border">
                        <p className="text-sm font-medium text-muted-foreground">Joined</p>
                        <p className="mt-1 text-2xl font-bold">{formatDate(user.created_at)}</p>
                    </div>
                </div>

                {/* Recent Generations */}
                <div>
                    <h3 className="mb-3 text-lg font-semibold">Recent Generations</h3>
                    {recentGenerations.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No generations yet.</p>
                    ) : (
                        <div className="rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-sidebar-border/70 text-left text-muted-foreground dark:border-sidebar-border">
                                        <th className="px-4 py-3 font-medium">Type</th>
                                        <th className="px-4 py-3 font-medium">Brief</th>
                                        <th className="px-4 py-3 font-medium">Status</th>
                                        <th className="px-4 py-3 font-medium text-right">Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentGenerations.map((gen) => (
                                        <tr key={gen.id} className="border-b border-sidebar-border/70 last:border-0 dark:border-sidebar-border">
                                            <td className="px-4 py-3 font-medium">
                                                {contentTypeLabels[gen.content_type] || gen.content_type}
                                            </td>
                                            <td className="max-w-[250px] truncate px-4 py-3 text-muted-foreground">
                                                {gen.user_prompt}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={gen.status} />
                                            </td>
                                            <td className="px-4 py-3 text-right text-muted-foreground">
                                                {formatDate(gen.created_at)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Recent Transactions */}
                <div>
                    <h3 className="mb-3 text-lg font-semibold">Recent Transactions</h3>
                    {recentTransactions.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No transactions yet.</p>
                    ) : (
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
                                    {recentTransactions.map((tx) => {
                                        const config = typeConfig[tx.type];
                                        const Icon = config.icon;
                                        return (
                                            <tr key={tx.id} className="border-b border-sidebar-border/70 last:border-0 dark:border-sidebar-border">
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <Icon className={`size-4 ${config.color}`} />
                                                        <span>{config.label}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">{tx.description}</td>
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
                    )}
                </div>
            </div>

            {/* Adjust Credits Dialog */}
            <Dialog open={showAdjustDialog} onOpenChange={setShowAdjustDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Adjust Credits for {user.name}</DialogTitle>
                        <DialogDescription>
                            Add or deduct credits. Use a positive number to add, negative to deduct. Current balance: {user.credit_balance} credits.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium">Amount</label>
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setAdjustAmount((prev) => String((parseInt(prev) || 0) - 1))}
                                >
                                    <Minus className="size-3.5" />
                                </Button>
                                <input
                                    type="number"
                                    value={adjustAmount}
                                    onChange={(e) => setAdjustAmount(e.target.value)}
                                    placeholder="e.g. 10 or -5"
                                    className="flex-1 rounded-lg border border-sidebar-border/70 bg-transparent px-3 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:border-sidebar-border"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setAdjustAmount((prev) => String((parseInt(prev) || 0) + 1))}
                                >
                                    <Plus className="size-3.5" />
                                </Button>
                            </div>
                            {adjustErrors.amount && (
                                <p className="mt-1 text-xs text-destructive">{adjustErrors.amount}</p>
                            )}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium">Reason</label>
                            <input
                                type="text"
                                value={adjustReason}
                                onChange={(e) => setAdjustReason(e.target.value)}
                                placeholder="e.g. Bonus credits, correction, etc."
                                className="w-full rounded-lg border border-sidebar-border/70 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:border-sidebar-border"
                            />
                            {adjustErrors.reason && (
                                <p className="mt-1 text-xs text-destructive">{adjustErrors.reason}</p>
                            )}
                        </div>
                        {adjustAmount && parseInt(adjustAmount) !== 0 && (
                            <div className="rounded-lg bg-muted/50 p-3 text-sm">
                                New balance will be:{' '}
                                <span className="font-semibold">
                                    {user.credit_balance + (parseInt(adjustAmount) || 0)} credits
                                </span>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAdjustDialog(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAdjust} disabled={adjusting || !adjustAmount || !adjustReason}>
                            {adjusting ? 'Adjusting...' : 'Adjust Credits'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

function StatusBadge({ status }: { status: string }) {
    const config: Record<string, { label: string; className: string; icon: React.ElementType }> = {
        pending: {
            label: 'Pending',
            className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
            icon: Clock,
        },
        completed: {
            label: 'Completed',
            className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
            icon: CheckCircle,
        },
        failed: {
            label: 'Failed',
            className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
            icon: Eye,
        },
    };

    const c = config[status] || config.pending;
    const Icon = c.icon;

    return (
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${c.className}`}>
            <Icon className="size-3" />
            {c.label}
        </span>
    );
}
