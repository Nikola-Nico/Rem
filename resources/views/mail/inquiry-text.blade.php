New "Book a call" request from the REM website

{{ $inquiry->roleLabel() }}: {{ $inquiry->name }}
Email: {{ $inquiry->email }}
@if ($inquiry->phone)
Phone / WhatsApp: {{ $inquiry->phone }}
@endif

@foreach ($inquiry->readable() as [$label, $value])
{{ $label }}: {{ $value }}
@endforeach
@if ($inquiry->message)

Message:
{{ $inquiry->message }}
@endif

Open REM Admin to mark it as contacted: {{ route('admin') }}#enquiries
Reply to this email to answer {{ Str::before(trim($inquiry->name).' ', ' ') }} directly.
