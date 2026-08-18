import { Head, Link, router, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle, Clock, Eye, Loader2, Trash2 } from 'lucide-react';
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

type Generation = {
    id: number;
    content_type: string;
    output_language: string;
    user_prompt: string;
    ai_content: string | null;
    edited_content: string | null;
    status: string;
    created_at: string;
    tone?: {
        id: number;
        name: string;
    } | null;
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
    generations: PaginatedData<Generation>;
};

const contentTypeLabels: Record<string, string> = {
    facebook_post: 'Facebook Post',
    tiktok_script: 'TikTok Script',
    marketing_copy: 'Marketing Copy',
    caption: 'Caption',
    blog_post: 'Blog Post',
};

const languageLabels: Record<string, string> = {
    en: 'English',
    my: 'Burmese',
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

function StatusBadge({ status }: { status: string }) {
    const config: Record<string, { label: string; className: string; icon: React.ElementType }> = {
        pending: {
            label: 'Pending',
            className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
            icon: Clock,
        },
        streaming: {
            label: 'Generating',
            className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            icon: Loader2,
        },
        completed: {
            label: 'Completed',
            className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
            icon: CheckCircle,
        },
        failed: {
            label: 'Failed',
            className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
            icon: AlertCircle,
        },
    };

    const c = config[status] || config.pending;
    const Icon = c.icon;

    return (
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${c.className}`}>
            <Icon className={`size-3 ${status === 'streaming' ? 'animate-spin' : ''}`} />
            {c.label}
        </span>
    );
}

export default function HistoryIndex({ generations: paginated }: Props) {
    const { flash } = usePage<{ flash: { success?: string; error?: string } }>().props;
    const [deleteTarget, setDeleteTarget] = useState<Generation | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash]);

    function handleDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/history/${deleteTarget.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    }

    return (
        <>
            <Head title="Content History" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div>
                    <h2 className="text-xl font-semibold">Content History</h2>
                    <p className="text-sm text-muted-foreground">
                        View and manage all your generated content.
                    </p>
                </div>

                {paginated.data.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-sidebar-border/70 p-12 text-center dark:border-sidebar-border">
                        <p className="text-lg font-medium text-muted-foreground">No content generated yet</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Start generating content to see it here.
                        </p>
                        <Button asChild className="mt-4">
                            <Link href="/generate">Generate Content</Link>
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-sidebar-border/70 text-left text-muted-foreground dark:border-sidebar-border">
                                        <th className="px-4 py-3 font-medium">Type</th>
                                        <th className="px-4 py-3 font-medium">Brief</th>
                                        <th className="px-4 py-3 font-medium">Language</th>
                                        <th className="px-4 py-3 font-medium">Tone</th>
                                        <th className="px-4 py-3 font-medium">Status</th>
                                        <th className="px-4 py-3 font-medium text-right">Date</th>
                                        <th className="px-4 py-3 font-medium text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginated.data.map((gen) => (
                                        <tr
                                            key={gen.id}
                                            className="border-b border-sidebar-border/70 last:border-0 dark:border-sidebar-border"
                                        >
                                            <td className="px-4 py-3 font-medium">
                                                {contentTypeLabels[gen.content_type] || gen.content_type}
                                            </td>
                                            <td className="max-w-[250px] truncate px-4 py-3 text-muted-foreground">
                                                {gen.user_prompt}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {languageLabels[gen.output_language] || gen.output_language}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {gen.tone?.name || '—'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={gen.status} />
                                            </td>
                                            <td className="px-4 py-3 text-right text-muted-foreground">
                                                {formatDate(gen.created_at)}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button variant="ghost" size="sm" asChild>
                                                        <Link href={`/history/${gen.id}`}>
                                                            <Eye className="size-3.5" />
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => setDeleteTarget(gen)}
                                                        className="text-destructive hover:bg-destructive hover:text-white"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {paginated.last_page > 1 && (
                            <div className="flex items-center justify-between text-sm">
                                <p className="text-muted-foreground">
                                    Page {paginated.current_page} of {paginated.last_page} ({paginated.total} generations)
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

            <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Generation</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this {deleteTarget ? contentTypeLabels[deleteTarget.content_type] || 'generation' : 'generation'}? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                            {deleting ? 'Deleting...' : 'Delete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
