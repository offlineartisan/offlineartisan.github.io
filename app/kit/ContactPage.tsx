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
  const {contactEmail, kofiUrl} = useSite();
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
            <h2 id="contact-heading" className={styles.heading}>
              {contactEmail}
            </h2>
            {kofiUrl ? (
              <p className={styles.linkRow}>
                <a className={styles.link} href={kofiUrl} rel="me noopener">
                  {t('contact.kofi')} <span aria-hidden="true">↗</span>
                </a>
              </p>
            ) : null}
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
