<?php

namespace App\Actions\Tone;

use App\Models\UserTone;

class DeleteToneAction
{
    public function __invoke(UserTone $tone): void
    {
        $tone->delete();
    }
}
