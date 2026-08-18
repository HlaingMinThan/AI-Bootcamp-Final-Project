<?php

namespace App\Http\Controllers;

use App\Enums\TransactionType;
use App\Models\Generation;
use App\Services\CreditService;
use App\Services\GeminiStreamService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\StreamedResponse;

class GenerationStreamController extends Controller
{
    public function stream(Request $request, Generation $generation, GeminiStreamService $gemini, CreditService $creditService): StreamedResponse
    {
        if ($generation->user_id !== $request->user()->id) {
            abort(403);
        }

        if (! in_array($generation->status, ['pending', 'streaming'])) {
            abort(409, 'Generation is not in a streamable state.');
        }

        Log::info('SSE stream starting', ['generation_id' => $generation->id, 'status' => $generation->status]);

        $generation->update(['status' => 'streaming']);

        return response()->stream(function () use ($generation, $gemini, $creditService) {
            // Extend time limit for long generations
            set_time_limit(120);

            // Clear all output buffers for real-time streaming
            while (ob_get_level() > 0) {
                ob_end_flush();
            }

            // Helper to send an SSE event
            $send = function (array $data): void {
                echo 'data: '.json_encode($data)."\n\n";
                flush();
            };

            try {
                $gemini->stream(
                    $generation->full_prompt,
                    onChunk: function (string $token) use ($send) {
                        $send(['token' => $token]);
                    },
                    onComplete: function (string $fullContent) use ($generation) {
                        $generation->update([
                            'ai_content' => $fullContent,
                            'status' => 'completed',
                        ]);
                    },
                );
            } catch (\Throwable $e) {
                Log::error('Generation stream failed', [
                    'generation_id' => $generation->id,
                    'user_id' => $generation->user_id,
                    'error' => $e->getMessage(),
                ]);

                $generation->update(['status' => 'failed']);

                $creditService->add(
                    $generation->user,
                    1,
                    'Refund — generation stream failure',
                    type: TransactionType::Refund,
                    generation: $generation,
                );

                $send(['error' => 'Generation failed. Your credit has been refunded. ('.$e->getMessage().')']);
            }

            $send(['done' => true]);
        }, 200, [
            'Content-Type' => 'text/event-stream',
            'Cache-Control' => 'no-cache, no-store',
            'X-Accel-Buffering' => 'no',
            'Connection' => 'keep-alive',
        ]);
    }
}
