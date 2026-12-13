<?php

namespace App\Support;

/**
 * The investor activity log is stored in English (see Investor::log). This shows
 * it in the portal's language: known sentences are translated with their amounts
 * and project names kept; anything else (like the investor's own message) as is.
 */
class ActivityText
{
    private const EUR = '€[\d,]+';

    private const TITLES = ['/^(?<project>.+) finished$/' => ':project finished'];

    private const DETAILS = [
        '/^REM opened your REM Invest account with a capital of (?<a>€[\d,]+)\.$/' => 'REM opened your REM Invest account with a capital of :a.',
        '/^(?<a>€[\d,]+) reserved on (?<names>.+)\. Waiting for REM to approve\.$/' => ':a reserved on :names. Waiting for REM to approve.',
        '/^(?<a>€[\d,]+) is now locked on your projects until they finish\.$/' => ':a is now locked on your projects until they finish.',
        '/^(?<a>€[\d,]+) is free again\. You can build a new plan\.$/' => ':a is free again. You can build a new plan.',
        '/^\+(?<a>€[\d,]+) added to your capital by REM\. It is free for your plan\.$/' => '+:a added to your capital by REM. It is free for your plan.',
        '/^(?<a>€[\d,]+) paid back: your (?<b>€[\d,]+) plus (?<c>€[\d,]+) return \(\+(?<p>[\d.]+)%\)\.$/' => ':a paid back: your :b plus :c return (+:p%).',
        '/^(?<a>€[\d,]+) returned to you\. It was reserved but not yet approved, so no return was paid\.$/' => ':a returned to you. It was reserved but not yet approved, so no return was paid.',
    ];

    public static function title(string $title): string
    {
        return self::match($title, self::TITLES) ?? __($title);
    }

    public static function detail(?string $detail): ?string
    {
        if ($detail === null) {
            return null;
        }

        return self::match($detail, self::DETAILS) ?? __($detail);
    }

    /** €38,240 in English; 38.240 € in Macedonian. */
    public static function eur(string $amount): string
    {
        if (app()->getLocale() !== 'mk') {
            return $amount;
        }

        return number_format((int) preg_replace('/\D/', '', $amount), 0, ',', '.').' €';
    }

    private static function match(string $text, array $patterns): ?string
    {
        foreach ($patterns as $re => $key) {
            if (! preg_match($re, $text, $m)) {
                continue;
            }
            $args = [];
            foreach ($m as $k => $v) {
                if (is_string($k)) {
                    $args[$k] = match (true) {
                        (bool) preg_match('/^'.self::EUR.'$/', $v) => self::eur($v),
                        $k === 'p' && app()->getLocale() === 'mk' => str_replace('.', ',', $v),
                        $k === 'names' => str_replace(' and ', ' '.__('and').' ', $v),
                        default => $v,
                    };
                }
            }

            return __($key, $args);
        }

        return null;
    }
}
