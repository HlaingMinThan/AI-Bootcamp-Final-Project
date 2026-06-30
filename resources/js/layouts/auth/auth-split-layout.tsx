import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;

    return (
        <div className="relative grid min-h-dvh flex-col items-center justify-center px-8 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0">
            <div className="relative hidden h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 p-10 text-white lg:flex">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-white/20 blur-3xl" />
                    <div className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-white/20 blur-3xl" />
                    <div className="absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 blur-2xl" />
                </div>

                <Link
                    href={home()}
                    className="relative z-20 flex items-center text-lg font-semibold tracking-tight"
                >
                    <AppLogoIcon className="mr-3 size-8 text-white" />
                    {name}
                </Link>

                <div className="relative z-20 space-y-8">
                    <div className="space-y-4">
                        <h2 className="text-3xl font-bold leading-tight tracking-tight">
                            Create compelling content
                            <br />
                            powered by AI
                        </h2>
                        <p className="max-w-md text-base leading-relaxed text-purple-100">
                            Generate marketing copy, social media posts, and blog content in seconds. Choose your tone, pick your language, and let AI do the rest.
                        </p>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center gap-3 text-sm text-purple-100">
                            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20">
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                </svg>
                            </div>
                            5 content types — Facebook, TikTok, Blog & more
                        </div>
                        <div className="flex items-center gap-3 text-sm text-purple-100">
                            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20">
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                </svg>
                            </div>
                            Custom writing tones for your brand voice
                        </div>
                        <div className="flex items-center gap-3 text-sm text-purple-100">
                            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20">
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                </svg>
                            </div>
                            English & Burmese language support
                        </div>
                    </div>
                </div>

                <p className="relative z-20 text-xs text-purple-200">
                    Powered by Google Gemini AI
                </p>
            </div>

            <div className="flex w-full items-center justify-center py-12 lg:p-8">
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[380px]">
                    <Link
                        href={home()}
                        className="relative z-20 flex items-center justify-center lg:hidden"
                    >
                        <AppLogoIcon className="h-10 text-primary sm:h-12" />
                    </Link>
                    <div className="flex flex-col items-start gap-2 text-left sm:items-center sm:text-center">
                        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                        <p className="text-sm text-balance text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
