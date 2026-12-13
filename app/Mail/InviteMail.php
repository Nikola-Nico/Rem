<?php

namespace App\Mail;

use App\Models\Investor;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/** The one-time link to set (or reset) a REM Invest password. */
class InviteMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Investor $investor, public string $link, public bool $reset = false) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->reset ? 'Set a new password for REM Invest' : 'Your access to REM Invest');
    }

    public function content(): Content
    {
        return new Content(view: 'mail.invite', text: 'mail.invite-text');
    }
}
