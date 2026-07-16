<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\UserTone;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<UserTone>
 */
class UserToneFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->unique()->words(2, true),
            'description' => fake()->sentence(),
            'sample_content' => fake()->optional()->paragraph(),
        ];
    }
}
