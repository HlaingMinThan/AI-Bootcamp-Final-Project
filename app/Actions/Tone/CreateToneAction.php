<?php

namespace App\Actions\Tone;

use App\Models\User;
use App\Models\UserTone;

class CreateToneAction
{
    public function __invoke(User $user, array $data): UserTone
    {
        return $user->tones()->create($data);
    }
}
