import { useState, type FormEvent } from 'react';
import { PROFILE } from '../data/portfolio';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formStatus, setFormStatus] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const openMailtoFallback = (senderName: string, senderEmail: string, bodyText: string) => {
    const subject = encodeURIComponent(`Portfolio Inquiry from ${senderName}`);
    const body = encodeURIComponent(
      `Name: ${senderName}\nEmail: ${senderEmail}\n\nMessage:\n${bodyText}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSending) return;

    setIsSending(true);
    setFormStatus('Sending message...');

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${PROFILE.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `Portfolio Inquiry from ${name}`,
          _replyto: email,
          _template: 'table',
        }),
      });

      const result = await response.json().catch(() => null);
      if (response.ok && (result?.success === 'true' || result?.success === true)) {
        setFormStatus(`Message sent to ${PROFILE.email}.`);
        setName('');
        setEmail('');
        setMessage('');
      } else {
        openMailtoFallback(name, email, message);
        setFormStatus(`Opening email client to send to ${PROFILE.email}.`);
      }
    } catch {
      openMailtoFallback(name, email, message);
      setFormStatus(`Opening email client to send to ${PROFILE.email}.`);
    } finally {
      setIsSending(false);
    }
  };

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(PROFILE.email).catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(PROFILE.email)}`;

  return (
    <main className="relative z-10 flex-1 flex items-center py-section">
      <div className="max-w-5xl w-full mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left Editorial Contact Info */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          <span className="text-label-sm text-primary uppercase tracking-widest">Contact</span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
            Let&apos;s build together.
          </h1>
          <p className="text-body-md text-on-surface-variant text-pretty">
            Open for full-stack web engineering, frontend architecture, and interactive 3D web projects in {PROFILE.location} and remote.
          </p>

          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 text-title-md text-on-surface hover:text-primary transition-colors duration-state-change w-fit cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                content_copy
              </span>
              <span>{copiedEmail ? `Copied ${PROFILE.email}` : PROFILE.email}</span>
            </button>

            <a
              href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 text-label-lg text-on-surface-variant hover:text-primary transition-colors w-fit"
            >
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                call
              </span>
              <span>{PROFILE.phone}</span>
            </a>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <a
                href={gmailComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-label-md text-primary hover:underline"
              >
                Open in Gmail
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                LinkedIn
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>

        {/* Right Quiet 3-Field Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-xl flex flex-col gap-gutter-md"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                aria-label="Your Name"
                className="rounded-DEFAULT bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant/60 px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                aria-label="Email Address"
                className="rounded-DEFAULT bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant/60 px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
              />
            </div>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me briefly about your project..."
              aria-label="Project Brief"
              className="rounded-DEFAULT bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant/60 px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
              <span className="text-label-sm text-primary" aria-live="polite">
                {formStatus}
              </span>
              <button
                type="submit"
                disabled={isSending}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary-container text-on-primary-container font-label font-medium hover:bg-primary hover:text-on-primary disabled:opacity-60 transition-colors duration-state-change cursor-pointer"
              >
                <span className="text-label-lg">{isSending ? 'Sending...' : 'Send Inquiry'}</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  north_east
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
