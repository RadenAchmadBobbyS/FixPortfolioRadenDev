import { useState, type FormEvent } from 'react';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formStatus, setFormStatus] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormStatus('Inquiry sent — reply within 24h.');
    setName('');
    setEmail('');
    setMessage('');
  };

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('hello@bobby.design').catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <main className="flex-1 flex items-center py-section">
      <div className="max-w-5xl w-full mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left Editorial Contact Info */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          <span className="text-label-sm text-primary uppercase tracking-widest">Contact</span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
            Let&apos;s build together.
          </h1>
          <p className="text-body-md text-on-surface-variant text-pretty">
            Booking select product design and fullstack partnerships for Q1–Q2 2026.
          </p>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-2 text-title-md text-on-surface hover:text-primary transition-colors duration-state-change w-fit pt-gutter-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              content_copy
            </span>
            <span>{copiedEmail ? 'Copied hello@bobby.design' : 'hello@bobby.design'}</span>
          </button>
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
            <div className="flex items-center justify-between gap-gutter-md pt-gutter-xs">
              <span className="text-label-sm text-primary" aria-live="polite">
                {formStatus}
              </span>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary-container text-on-primary-container font-label font-medium hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer"
              >
                <span className="text-label-lg">Send Inquiry</span>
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
