import { Head, Link, router, usePage } from '@inertiajs/react';
import { Edit, Plus, Trash2 } from 'lucide-react';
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
import { index as tonesIndex } from '@/routes/tones';
import { create, edit, destroy } from '@/routes/tones';

type Tone = {
    id: number;
    name: string;
    description: string;
    sample_content: string | null;
    created_at: string;
};

type PaginatedTones = {
    data: Tone[];
    current_page: number;
    last_page: number;
    next_page_url: string | null;
    prev_page_url: string | null;
};

type Props = {
    tones: PaginatedTones;
};

export default function TonesIndex({ tones }: Props) {
    const { flash } = usePage<{ flash: { success?: string; error?: string } }>().props;
    const [deleteTarget, setDeleteTarget] = useState<Tone | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash]);

    function handleDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(destroy.url(deleteTarget.id), {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    }

    return (
        <>
            <Head title="Tones" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">Writing Tones</h2>
                        <p className="text-sm text-muted-foreground">
                            Define your personal writing styles for AI-generated content.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={create()}>
                            <Plus className="size-4" />
                            New Tone
                        </Link>
                    </Button>
                </div>

                {tones.data.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-sidebar-border/70 p-12 text-center dark:border-sidebar-border">
                        <p className="text-lg font-medium text-muted-foreground">No tones yet</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Create your first writing tone to personalize your content.
                        </p>
                        <Button asChild className="mt-4">
                            <Link href={create()}>
                                <Plus className="size-4" />
                                Create Tone
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {tones.data.map((tone) => (
                            <div
                                key={tone.id}
                                className="group flex flex-col justify-between rounded-xl border border-sidebar-border/70 p-5 transition-shadow hover:shadow-md dark:border-sidebar-border"
                            >
                                <div>
                                    <h3 className="font-semibold">{tone.name}</h3>
                                    <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                                        {tone.description}
                                    </p>
                                </div>
                                <div className="mt-4 flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={edit(tone.id)}>
                                            <Edit className="size-3.5" />
                                            Edit
                                        </Link>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setDeleteTarget(tone)}
                                        className="text-destructive hover:bg-destructive hover:text-white"
                                    >
                                        <Trash2 className="size-3.5" />
                                        Delete
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {tones.last_page > 1 && (
                    <div className="flex items-center justify-center gap-2">
                        {tones.prev_page_url && (
                            <Button variant="outline" size="sm" asChild>
                                <Link href={tones.prev_page_url}>Previous</Link>
                            </Button>
                        )}
                        <span className="text-sm text-muted-foreground">
                            Page {tones.current_page} of {tones.last_page}
                        </span>
                        {tones.next_page_url && (
                            <Button variant="outline" size="sm" asChild>
                                <Link href={tones.next_page_url}>Next</Link>
                            </Button>
                        )}
                    </div>
                )}
            </div>

            <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Tone</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete &ldquo;{deleteTarget?.name}&rdquo;? This action cannot be undone.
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

TonesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Tones',
            href: tonesIndex(),
        },
    ],
};
