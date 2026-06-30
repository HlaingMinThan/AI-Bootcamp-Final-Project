<?php

namespace App\Models;

use App\Enums\ContentType;
use App\Enums\OutputLanguage;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Generation extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'tone_id',
        'content_type',
        'output_language',
        'user_prompt',
        'tone_snapshot',
        'full_prompt',
        'ai_content',
        'edited_content',
        'credits_used',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'content_type' => ContentType::class,
            'output_language' => OutputLanguage::class,
            'credits_used' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function tone(): BelongsTo
    {
        return $this->belongsTo(UserTone::class, 'tone_id');
    }

    public function creditTransaction(): HasOne
    {
        return $this->hasOne(CreditTransaction::class);
    }
}
