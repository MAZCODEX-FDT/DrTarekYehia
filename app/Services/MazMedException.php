<?php

namespace App\Services;

use RuntimeException;

class MazMedException extends RuntimeException
{
    public function __construct(public readonly string $reason, string $message = '', public readonly int $status = 0)
    {
        parent::__construct($message ?: $reason);
    }

    /** Something the patient can fix, as opposed to MazMed being unreachable or misconfigured. */
    public function isRefusal(): bool
    {
        return in_array($this->reason, ['invalid_phone', 'not_bookable'], true);
    }
}
