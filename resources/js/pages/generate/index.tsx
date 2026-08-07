import { Head, useForm } from '@inertiajs/react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

type Tone = {
    id: number;
    name: string;
    description: string;
};

type Option = {
    value: string;
    label: string;
};

type Props = {
    tones: Tone[];
    contentTypes: Option[];
    languages: Option[];
    creditBalance: number;
};

export default function GenerateIndex({ tones, contentTypes, languages, creditBalance }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        content_type: '',
        output_language: 'en',
        user_prompt: '',
        tone_id: '' as string | number,
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post('/generate');
    }

    return (
        <>
            <Head title="Generate Content" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">Generate Content</h2>
                        <p className="text-sm text-muted-foreground">
                            Describe what you need and let AI create it for you.
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-muted-foreground">Credits Available</p>
                        <p className="text-2xl font-bold">{creditBalance}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="content_type">Content Type</Label>
                        <Select
                            value={data.content_type}
                            onValueChange={(value) => setData('content_type', value)}
                        >
                            <SelectTrigger id="content_type">
                                <SelectValue placeholder="Select content type" />
                            </SelectTrigger>
                            <SelectContent>
                                {contentTypes.map((type) => (
                                    <SelectItem key={type.value} value={type.value}>
                                        {type.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.content_type && (
                            <p className="text-sm text-destructive">{errors.content_type}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="output_language">Output Language</Label>
                        <Select
                            value={data.output_language}
                            onValueChange={(value) => setData('output_language', value)}
                        >
                            <SelectTrigger id="output_language">
                                <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                            <SelectContent>
                                {languages.map((lang) => (
                                    <SelectItem key={lang.value} value={lang.value}>
                                        {lang.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.output_language && (
                            <p className="text-sm text-destructive">{errors.output_language}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="tone_id">Writing Tone (Optional)</Label>
                        <Select
                            value={data.tone_id ? String(data.tone_id) : ''}
                            onValueChange={(value) => setData('tone_id', value === 'none' ? '' : Number(value))}
                        >
                            <SelectTrigger id="tone_id">
                                <SelectValue placeholder="No tone — use default style" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">No tone — use default style</SelectItem>
                                {tones.map((tone) => (
                                    <SelectItem key={tone.id} value={String(tone.id)}>
                                        {tone.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.tone_id && (
                            <p className="text-sm text-destructive">{errors.tone_id}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="user_prompt">Content Brief</Label>
                        <Textarea
                            id="user_prompt"
                            value={data.user_prompt}
                            onChange={(e) => setData('user_prompt', e.target.value)}
                            placeholder="Describe what you want to generate. Be specific about your topic, target audience, key points, and any details you'd like included..."
                            rows={6}
                            className="resize-none"
                        />
                        <div className="flex items-center justify-between">
                            {errors.user_prompt ? (
                                <p className="text-sm text-destructive">{errors.user_prompt}</p>
                            ) : (
                                <p className="text-xs text-muted-foreground">Minimum 10 characters</p>
                            )}
                            <p className="text-xs text-muted-foreground">
                                {data.user_prompt.length}/2000
                            </p>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={processing || creditBalance < 1}
                    >
                        <Sparkles className="size-4" />
                        {processing ? 'Generating...' : 'Generate Content (1 Credit)'}
                    </Button>

                    {creditBalance < 1 && (
                        <p className="text-center text-sm text-destructive">
                            You need at least 1 credit to generate content.{' '}
                            <a href="/billing" className="underline">
                                Buy credits
                            </a>
                        </p>
                    )}
                </form>
            </div>
        </>
    );
}
