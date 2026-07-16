<?php

namespace App\Policies;

use App\Models\User;
use App\Models\UserTone;

class TonePolicy
{
    public function view(User $user, UserTone $tone): bool
    {
        return $user->id === $tone->user_id;
    }

    public function update(User $user, UserTone $tone): bool
    {
        return $user->id === $tone->user_id;
    }

    public function delete(User $user, UserTone $tone): bool
    {
        return $user->id === $tone->user_id;
    }
}
