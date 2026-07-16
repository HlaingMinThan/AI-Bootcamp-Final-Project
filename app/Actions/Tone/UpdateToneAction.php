<?php

namespace App\Actions\Tone;

use App\Models\UserTone;

class UpdateToneAction
{
    public function __invoke(UserTone $tone, array $data): UserTone
    {
        $tone->update($data);

        return $tone;
    }
}
