import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { index as tonesIndex, store } from '@/routes/tones';

export default function CreateTone() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        description: '',
        sample_content: '',
    });

    function submit(e: FormEvent) {
        e.preventDefault();
        post(store.url());
    }

    return (
        <>
            <Head title="Create Tone" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div>
                    <h2 className="text-xl font-semibold">Create Tone</h2>
                    <p className="text-sm text-muted-foreground">
                        Define a new writing style for your AI-generated content.
                    </p>
                </div>

                <form onSubmit={submit} className="max-w-lg space-y-6">
                    <div className="grid gap-1.5">
                        <Label htmlFor="name">Tone Name</Label>
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                            autoFocus
                            placeholder="e.g. Professional, Casual, Witty"
                            className="h-11"
                        />
                        <InputError message={errors.name} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            required
                            rows={5}
                            placeholder="Describe the writing style, voice, and personality. e.g. Friendly and professional. Uses short sentences. Includes emojis occasionally. Always ends with a call to action."
                            className="min-h-[120px] resize-y"
                        />
                        <InputError message={errors.description} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="sample_content">Sample Content <span className="text-muted-foreground">(optional)</span></Label>
                        <Textarea
                            id="sample_content"
                            value={data.sample_content}
                            onChange={(e) => setData('sample_content', e.target.value)}
                            rows={5}
                            placeholder="Paste a sample of content written in this tone. This helps the AI better understand your writing style."
                            className="min-h-[120px] resize-y"
                        />
                        <InputError message={errors.sample_content} />
                    </div>

                    <div className="flex items-center gap-3">
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            Create Tone
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={tonesIndex()}>Cancel</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

CreateTone.layout = {
    breadcrumbs: [
        {
            title: 'Tones',
            href: tonesIndex(),
        },
        {
            title: 'Create',
            href: '#',
        },
    ],
};
