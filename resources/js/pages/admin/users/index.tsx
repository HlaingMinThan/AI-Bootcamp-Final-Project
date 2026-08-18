import { Head, Link, router } from '@inertiajs/react';
import { Eye, Search, Shield, User } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type UserData = {
    id: number;
    name: string;
    email: string;
    credit_balance: number;
    is_admin: boolean;
    generations_count: number;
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
    users: PaginatedData<UserData>;
    filters: {
        search: string;
    };
};

function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export default function AdminUsersIndex({ users: paginated, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function handleSearch(e: React.FormEvent) {
        e.preventDefault();
        router.get('/admin/users', { search: search || undefined }, { preserveState: true });
    }

    return (
        <>
            <Head title="Admin - Users" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">User Management</h2>
                        <p className="text-sm text-muted-foreground">
                            View and manage all registered users.
                        </p>
                    </div>
                    <p className="text-sm text-muted-foreground">{paginated.total} users</p>
                </div>

                <form onSubmit={handleSearch} className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-lg border border-sidebar-border/70 bg-transparent py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:border-sidebar-border"
                        />
                    </div>
                    <Button type="submit" variant="outline" size="sm">
                        Search
                    </Button>
                </form>

                <div className="rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-sidebar-border/70 text-left text-muted-foreground dark:border-sidebar-border">
                                <th className="px-4 py-3 font-medium">User</th>
                                <th className="px-4 py-3 font-medium">Email</th>
                                <th className="px-4 py-3 font-medium text-right">Credits</th>
                                <th className="px-4 py-3 font-medium text-right">Generations</th>
                                <th className="px-4 py-3 font-medium">Role</th>
                                <th className="px-4 py-3 font-medium text-right">Joined</th>
                                <th className="px-4 py-3 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.data.map((user) => (
                                <tr
                                    key={user.id}
                                    className="border-b border-sidebar-border/70 last:border-0 dark:border-sidebar-border"
                                >
                                    <td className="px-4 py-3 font-medium">
                                        <div className="flex items-center gap-2">
                                            <div className="flex size-8 items-center justify-center rounded-full bg-primary/10">
                                                <User className="size-4 text-primary" />
                                            </div>
                                            {user.name}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                                    <td className="px-4 py-3 text-right font-medium">{user.credit_balance}</td>
                                    <td className="px-4 py-3 text-right text-muted-foreground">{user.generations_count}</td>
                                    <td className="px-4 py-3">
                                        {user.is_admin ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                                <Shield className="size-3" />
                                                Admin
                                            </span>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">User</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right text-muted-foreground">
                                        {formatDate(user.created_at)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href={`/admin/users/${user.id}`}>
                                                <Eye className="size-3.5" />
                                                View
                                            </Link>
                                        </Button>
                                    </td>
                                </tr>
                            ))}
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
            </div>
        </>
    );
}
