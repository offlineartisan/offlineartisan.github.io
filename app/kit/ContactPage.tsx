'use client';

import styles from './ContactPage.module.css';

import * as React from 'react';

import Button from '~/kit/ui/Button';
import Input from '~/kit/ui/Input';
import TextArea from '~/kit/ui/TextArea';
import {useT} from '~/lib/i18n';
import {useSite} from '~/lib/site';


type FormErrors = {
  name?: string;
  email?: string;
  message?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ContactPage: React.FC = () => {
  const t = useT();
  const {contactEmail} = useSite();
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const name = (data.get('name') ?? '').toString().trim();
    const email = (data.get('email') ?? '').toString().trim();
    const message = (data.get('message') ?? '').toString().trim();

    const nextErrors: FormErrors = {};
    if (!name) nextErrors.name = t('contact.validation.nameRequired');
    if (!email) nextErrors.email = t('contact.validation.emailRequired');
    else if (!EMAIL_PATTERN.test(email)) nextErrors.email = t('contact.validation.emailInvalid');
    if (!message) nextErrors.message = t('contact.validation.messageRequired');

    setErrors(nextErrors);

    if (nextErrors.name) {
      document.getElementById('contact-name')?.focus();
      return;
    }
    if (nextErrors.email) {
      document.getElementById('contact-email')?.focus();
      return;
    }
    if (nextErrors.message) {
      document.getElementById('contact-message')?.focus();
      return;
    }

    const subject = t('contact.email.subjectPrefix');
    const bodyLines = [
      `${t('contact.email.nameLine')}: ${name}`,
      `${t('contact.email.emailLine')}: ${email}`,
      '',
      message,
    ];

    const mailto = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

    setSubmitted(true);
    window.location.href = mailto;
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className={styles.root}>
      <main className={styles.main} id="content">
        <div className={styles.body}>
          {/*
            The heading is the panel's first line. It used to stand above the
            panel, on the field, where the field's bright blocks ran behind it.
          */}
          <section className={styles.panel} aria-labelledby="contact-heading">
            <h1 id="contact-heading" className={styles.heading}>
              {t('contact.hero.heading')}
            </h1>

            {submitted ? (
              <div className={styles.confirmation} role="status">
                <p className={styles.confirmationTitle}>{t('contact.confirmation.title')}</p>
                <p className={styles.confirmationText}>
                  {t('contact.confirmation.body', {email: contactEmail})}
                </p>
              </div>
            ) : (
              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                {hasErrors && (
                  <p className={styles.errorSummary} role="alert">
                    {t('contact.form.errorSummary')}
                  </p>
                )}

                <div className={styles.row}>
                  <div>
                    <Input
                      id="contact-name"
                      name="name"
                      label={t('contact.form.nameLabel')}
                      placeholder={t('contact.form.namePlaceholder')}
                      autoComplete="name"
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                    />
                    {errors.name && (
                      <span id="name-error" className={styles.error}>
                        {errors.name}
                      </span>
                    )}
                  </div>
                  <div>
                    <Input
                      id="contact-email"
                      name="email"
                      type="email"
                      label={t('contact.form.emailLabel')}
                      placeholder={t('contact.form.emailPlaceholder')}
                      autoComplete="email"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                    />
                    {errors.email && (
                      <span id="email-error" className={styles.error}>
                        {errors.email}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label className={styles.selectLabel} htmlFor="contact-message">
                    {t('contact.form.messageLabel')}
                  </label>
                  <TextArea
                    id="contact-message"
                    name="message"
                    placeholder={t('contact.form.messagePlaceholder')}
                    rows={1}
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? 'message-error' : undefined}
                  />
                  {errors.message && (
                    <span id="message-error" className={styles.error}>
                      {errors.message}
                    </span>
                  )}
                </div>

                <div className={styles.submitRow}>
                  <Button type="submit">{t('contact.form.submit')}</Button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>

      <a className={styles.footer} href="/">
        <span aria-hidden="true">⭠</span> {t('contact.footer')}
      </a>
    </div>
  );
};

export default ContactPage;
