<?php

namespace App\Services;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\GuzzleException;
use RuntimeException;

class GeminiStreamService
{
    protected string $apiKey;

    protected string $model;

    public function __construct()
    {
        $this->apiKey = config('services.gemini.api_key');
        $this->model = config('services.gemini.model', 'gemini-2.0-flash');
    }

    /**
     * Stream content from Gemini API.
     *
     * @param  callable(string): void  $onChunk  Called with each text token
     * @param  callable(string): void  $onComplete  Called with full concatenated content
     */
    public function stream(string $prompt, callable $onChunk, callable $onComplete): void
    {
        if (empty($this->apiKey)) {
            throw new RuntimeException('GEMINI_API_KEY is not configured.');
        }

        $url = "https://generativelanguage.googleapis.com/v1beta/models/{$this->model}:streamGenerateContent?alt=sse&key={$this->apiKey}";

        $payload = [
            'contents' => [
                [
                    'parts' => [
                        ['text' => $prompt],
                    ],
                ],
            ],
            'generationConfig' => [
                'temperature' => 0.7,
                'maxOutputTokens' => 4096,
            ],
        ];

        $client = new Client;
        $fullContent = '';
        $buffer = '';

        try {
            $response = $client->post($url, [
                'json' => $payload,
                'stream' => true,
                'timeout' => 120,
                'connect_timeout' => 15,
            ]);

            $statusCode = $response->getStatusCode();
            if ($statusCode !== 200) {
                throw new RuntimeException("Gemini API returned HTTP {$statusCode}");
            }

            $body = $response->getBody();

            while (! $body->eof()) {
                $chunk = $body->read(1024);
                if ($chunk === '' || $chunk === false) {
                    continue;
                }

                $buffer .= $chunk;

                // Process complete lines from the buffer
                while (($pos = strpos($buffer, "\n")) !== false) {
                    $line = substr($buffer, 0, $pos);
                    $buffer = substr($buffer, $pos + 1);

                    $line = trim($line);
                    if ($line === '' || ! str_starts_with($line, 'data: ')) {
                        continue;
                    }

                    $json = substr($line, 6);
                    $token = $this->extractText($json);

                    if ($token !== null && $token !== '') {
                        $fullContent .= $token;
                        $onChunk($token);
                    }
                }
            }

            // Process remaining buffer
            $remaining = trim($buffer);
            if ($remaining !== '' && str_starts_with($remaining, 'data: ')) {
                $json = substr($remaining, 6);
                $token = $this->extractText($json);
                if ($token !== null && $token !== '') {
                    $fullContent .= $token;
                    $onChunk($token);
                }
            }
        } catch (GuzzleException $e) {
            throw new RuntimeException('Gemini API connection failed: '.$e->getMessage());
        }

        if ($fullContent === '') {
            throw new RuntimeException('Gemini API returned no content.');
        }

        $onComplete($fullContent);
    }

    protected function extractText(string $json): ?string
    {
        try {
            $data = json_decode($json, true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return null;
        }

        return $data['candidates'][0]['content']['parts'][0]['text'] ?? null;
    }
}
