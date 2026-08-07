import { Head } from '@inertiajs/react';
import { AlertCircle, CheckCircle, ClipboardCopy, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

type Generation = {
    id: number;
    content_type: string;
    output_language: string;
    user_prompt: string;
    tone_snapshot: string | null;
    ai_content: string | null;
    status: string;
    credits_used: number;
    created_at: string;
    tone?: {
        id: number;
        name: string;
    } | null;
};

type Props = {
    generation: Generation;
    autostream: boolean;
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

export default function HistoryShow({ generation, autostream }: Props) {
    const [streamedContent, setStreamedContent] = useState('');
    const [status, setStatus] = useState(generation.status);
    const [error, setError] = useState<string | null>(null);
    const streamStarted = useRef(false);
    const statusRef = useRef(status);
    const contentRef = useRef<HTMLDivElement>(null);

    // Keep ref in sync so event handlers always read the latest status
    statusRef.current = status;

    const displayContent =
        status === 'completed' && generation.ai_content
            ? generation.ai_content
            : streamedContent;

    const startStream = useCallback(() => {
        if (streamStarted.current) return;
        streamStarted.current = true;
        setStatus('streaming');
        setError(null);

        const source = new EventSource(`/generate/${generation.id}/stream`);

        source.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);

                if (data.token) {
                    setStreamedContent((prev) => prev + data.token);
                }

                if (data.error) {
                    setError(data.error);
                    setStatus('failed');
                    source.close();
                }

                if (data.done && !data.error) {
                    setStatus('completed');
                    source.close();
                }
            } catch {
                // Ignore malformed events
            }
        };

        source.onerror = () => {
            source.close();
            // Only set error if not already finished
            if (statusRef.current !== 'completed' && statusRef.current !== 'failed') {
                setError('Connection to server lost. Please refresh the page.');
                setStatus('failed');
            }
        };

        return () => source.close();
    }, [generation.id]);

    useEffect(() => {
        if (autostream && (status === 'pending' || status === 'streaming')) {
            const cleanup = startStream();
            return cleanup;
        }
    }, [autostream, status, startStream]);

    // Auto-scroll as content streams in
    useEffect(() => {
        if (contentRef.current && status === 'streaming') {
            contentRef.current.scrollTop = contentRef.current.scrollHeight;
        }
    }, [streamedContent, status]);

    function handleCopy() {
        if (displayContent) {
            navigator.clipboard.writeText(displayContent);
            toast.success('Content copied to clipboard');
        }
    }

    return (
        <>
            <Head title={contentTypeLabels[generation.content_type] || 'Generation'} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">
                            {contentTypeLabels[generation.content_type] || generation.content_type}
                        </h2>
                        <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                            <span>{languageLabels[generation.output_language] || generation.output_language}</span>
                            {generation.tone?.name && (
                                <>
                                    <span>&middot;</span>
                                    <span>Tone: {generation.tone.name}</span>
                                </>
                            )}
                        </div>
                    </div>
                    <StatusBadge status={status} />
                </div>

                {/* User Brief */}
                <div className="rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Your Brief
                    </p>
                    <p className="text-sm leading-relaxed">{generation.user_prompt}</p>
                </div>

                {/* Error Banner */}
                {error && (
                    <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
                        <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
                        <div>
                            <p className="text-sm font-medium text-destructive">Generation Failed</p>
                            <p className="mt-0.5 text-sm text-destructive/80">{error}</p>
                        </div>
                    </div>
                )}

                {/* AI Output Area */}
                <div
                    ref={contentRef}
                    className="relative min-h-[300px] flex-1 overflow-y-auto rounded-xl border border-sidebar-border/70 dark:border-sidebar-border"
                >
                    {/* Streaming / Connecting State */}
                    {status === 'streaming' && streamedContent === '' && (
                        <div className="flex h-full flex-col items-center justify-center gap-3 p-6">
                            <div className="relative">
                                <Sparkles className="size-8 text-primary" />
                                <span className="absolute -right-1 -top-1 size-3 animate-ping rounded-full bg-primary/60" />
                            </div>
                            <div className="text-center">
                                <p className="font-medium">AI is generating your content...</p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    This usually takes 5-15 seconds. Content will appear here as it's written.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Pending State (no autostream) */}
                    {status === 'pending' && !autostream && (
                        <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
                            <Loader2 className="size-6" />
                            <p>Generation is queued and waiting to start.</p>
                        </div>
                    )}

                    {/* Content Output */}
                    {displayContent && (
                        <div className="p-6">
                            <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap leading-relaxed">
                                {displayContent}
                                {status === 'streaming' && (
                                    <span className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-primary" />
                                )}
                            </div>
                        </div>
                    )}

                    {/* Failed with no content */}
                    {status === 'failed' && !displayContent && !error && (
                        <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
                            <AlertCircle className="size-6" />
                            <p>Generation failed. Your credit has been refunded.</p>
                        </div>
                    )}

                    {/* Streaming indicator bar at bottom */}
                    {status === 'streaming' && streamedContent !== '' && (
                        <div className="sticky bottom-0 border-t border-sidebar-border/70 bg-background/80 px-4 py-2 backdrop-blur-sm dark:border-sidebar-border">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Loader2 className="size-3 animate-spin" />
                                AI is still writing...
                            </div>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                {status === 'completed' && displayContent && (
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={handleCopy}>
                            <ClipboardCopy className="size-3.5" />
                            Copy to Clipboard
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                            <a href="/generate">
                                <RotateCcw className="size-3.5" />
                                Generate Another
                            </a>
                        </Button>
                    </div>
                )}

                {status === 'failed' && (
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <a href="/generate">
                                <RotateCcw className="size-3.5" />
                                Try Again
                            </a>
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}

function StatusBadge({ status }: { status: string }) {
    const config: Record<string, { label: string; className: string; icon?: React.ElementType }> = {
        pending: {
            label: 'Pending',
            className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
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
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${c.className}`}>
            {Icon && <Icon className={`size-3 ${status === 'streaming' ? 'animate-spin' : ''}`} />}
            {c.label}
        </span>
    );
}
