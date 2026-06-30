<?php

namespace App\Enums;

enum OutputLanguage: string
{
    case English = 'en';
    case Burmese = 'my';

    public function label(): string
    {
        return match ($this) {
            self::English => 'English',
            self::Burmese => 'Burmese',
        };
    }
}
