import React, { useEffect, useRef, useState } from 'react';
import {
    ADDRESS_REQUEST_TITLE,
    NAME_ONE,
    NAME_TWO,
    LANDING_CONNECTOR,
    FORM_LEGEND_PERSON_ONE,
    FORM_LEGEND_PERSON_TWO,
    FORM_LEGEND_MAILING_ADDRESS,
    FORM_LABEL_FIRST_NAME,
    FORM_LABEL_LAST_NAME,
    FORM_LABEL_BIRTHDAY,
    FORM_LABEL_ADDRESS_1,
    FORM_LABEL_ADDRESS_2,
    FORM_LABEL_CITY,
    FORM_LABEL_STATE,
    FORM_LABEL_ZIP,
    FORM_LABEL_PHONE,
    FORM_ERROR_SUMMARY,
    FORM_SUCCESS_MESSAGE,
    FORM_SUCCESS_CLOSE,
    FORM_SUBMITTED_LABEL,
    ADDRESS_FORM_SCRIPT_URL,
} from '../utils/Constants';
import { validateAddressForm, REQUIRED_FIELDS, FormErrors } from '../utils/validation';
import envelopeImage from '../assets/images/envelope.png';
import '../assets/styles/AddressRequest.scss';

function AddressRequest() {
    const [status, setStatus] = useState<string>('');
    const [sending, setSending] = useState<boolean>(false);
    const [submitted, setSubmitted] = useState<boolean>(false);
    const [showThanks, setShowThanks] = useState<boolean>(false);
    const closeRef = useRef<HTMLButtonElement>(null);
    const [errors, setErrors] = useState<FormErrors>({});
    const rootRef = useRef<HTMLDivElement>(null);

    // Page title (restored on leave so the home page keeps its own)
    useEffect(() => {
        const previousTitle = document.title;
        document.title = 'Camille and Phouthasak is request contact info';
        return () => {
            document.title = previousTitle;
        };
    }, []);

    // Parallax: expose the scroll position as CSS variables (no re-renders)
    useEffect(() => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion) return;

        let frame = 0;
        const update = () => {
            frame = 0;
            const root = rootRef.current;
            if (!root) return;
            const y = window.scrollY;
            const progress = Math.min(1, y / window.innerHeight);
            root.style.setProperty('--scroll', `${y}`);
            root.style.setProperty('--progress', `${progress}`);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, []);

    // Modal: focus the close button, close on Escape
    useEffect(() => {
        if (!showThanks) return;
        closeRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setShowThanks(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [showThanks]);

    const clearError = (e: React.FormEvent<HTMLFormElement>) => {
        const name = (e.target as HTMLInputElement).name;
        if (name && errors[name]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[name];
                return next;
            });
        }
    };

    // Shared props/markup for an input and its error message
    const errorProps = (name: string) => ({
        'aria-required': REQUIRED_FIELDS.includes(name) ? true : undefined,
        'aria-invalid': errors[name] ? true : undefined,
        'aria-describedby': errors[name] ? `${name}-error` : undefined,
    });
    const renderError = (name: string) =>
        errors[name] ? <span className="ar-error" id={`${name}-error`}>{errors[name]}</span> : null;

    const scrollToForm = () => {
        document.getElementById('form-start')?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (submitted || sending) return; // one submission per page load
        const form = e.currentTarget;

        const values: Record<string, string> = {};
        new FormData(form).forEach((value, key) => { values[key] = String(value); });
        const found = validateAddressForm(values);
        setErrors(found);
        const firstInvalid = Object.keys(found)[0];
        if (firstInvalid) {
            setStatus(FORM_ERROR_SUMMARY);
            // Focus the first invalid field in document order
            const invalid = form.querySelector<HTMLInputElement>(
                Object.keys(found).map((n) => `[name="${n}"]`).join(',')
            );
            invalid?.focus();
            return;
        }

        setSending(true);
        setStatus('Sending...');

        try {
            await fetch(ADDRESS_FORM_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                body: new URLSearchParams(new FormData(form) as unknown as Record<string, string>),
            });
            setStatus('');
            setSubmitted(true);
            setShowThanks(true);
            form.reset();
            setErrors({});
        } catch (err) {
            setStatus('Something went wrong. Please try again.');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="address-request" ref={rootRef}>
            <section className="ar-hero">
                <div className="ar-stage">
                    <img className="ar-envelope" src={envelopeImage} alt="" />
                    <div className="ar-invite">
                        <span className="ar-invite-name">{NAME_ONE}</span>
                        <span className="ar-invite-connector">{LANDING_CONNECTOR}</span>
                        <span className="ar-invite-name">{NAME_TWO}</span>
                    </div>
                </div>
                <button type="button" className="ar-scroll-cue" onClick={scrollToForm}>
                    {ADDRESS_REQUEST_TITLE}
                    <span aria-hidden="true">&darr;</span>
                </button>
            </section>

            <div className="ar-wrap" id="form-start">
                <main className="ar-card">
                    <h1>{ADDRESS_REQUEST_TITLE}</h1>

                    <form onSubmit={handleSubmit} onInput={clearError} noValidate>
                        <fieldset>
                            <legend>{FORM_LEGEND_PERSON_ONE}</legend>
                            <div className="ar-row">
                                <div className="ar-field">
                                    <label htmlFor="first_name_1">{FORM_LABEL_FIRST_NAME}</label>
                                    <input id="first_name_1" name="first_name_1" placeholder="First name" {...errorProps('first_name_1')} />
                                    {renderError('first_name_1')}
                                </div>
                                <div className="ar-field">
                                    <label htmlFor="last_name_1">{FORM_LABEL_LAST_NAME}</label>
                                    <input id="last_name_1" name="last_name_1" placeholder="Last name" {...errorProps('last_name_1')} />
                                    {renderError('last_name_1')}
                                </div>
                            </div>
                            <div className="ar-field">
                                <label htmlFor="birthday_1">{FORM_LABEL_BIRTHDAY}</label>
                                <input id="birthday_1" name="birthday_1" type="date" {...errorProps('birthday_1')} />
                                {renderError('birthday_1')}
                            </div>
                        </fieldset>

                        <fieldset>
                            <legend>{FORM_LEGEND_PERSON_TWO}</legend>
                            <div className="ar-row">
                                <div className="ar-field">
                                    <label htmlFor="first_name_2">{FORM_LABEL_FIRST_NAME}</label>
                                    <input id="first_name_2" name="first_name_2" placeholder="First name" {...errorProps('first_name_2')} />
                                    {renderError('first_name_2')}
                                </div>
                                <div className="ar-field">
                                    <label htmlFor="last_name_2">{FORM_LABEL_LAST_NAME}</label>
                                    <input id="last_name_2" name="last_name_2" placeholder="Last name" {...errorProps('last_name_2')} />
                                    {renderError('last_name_2')}
                                </div>
                            </div>
                            <div className="ar-field">
                                <label htmlFor="birthday_2">{FORM_LABEL_BIRTHDAY}</label>
                                <input id="birthday_2" name="birthday_2" type="date" {...errorProps('birthday_2')} />
                                {renderError('birthday_2')}
                            </div>
                        </fieldset>

                        <fieldset>
                            <legend>{FORM_LEGEND_MAILING_ADDRESS}</legend>
                            <div className="ar-field">
                                <label htmlFor="address_1">{FORM_LABEL_ADDRESS_1}</label>
                                <input id="address_1" name="address_1" placeholder="Street address" {...errorProps('address_1')} />
                                {renderError('address_1')}
                            </div>
                            <div className="ar-field">
                                <label htmlFor="address_2">{FORM_LABEL_ADDRESS_2}</label>
                                <input id="address_2" name="address_2" placeholder="Apt, suite, etc. (optional)" {...errorProps('address_2')} />
                                {renderError('address_2')}
                            </div>
                            <div className="ar-row">
                                <div className="ar-field">
                                    <label htmlFor="city">{FORM_LABEL_CITY}</label>
                                    <input id="city" name="city" placeholder="City" {...errorProps('city')} />
                                    {renderError('city')}
                                </div>
                                <div className="ar-field">
                                    <label htmlFor="state">{FORM_LABEL_STATE}</label>
                                    <input id="state" name="state" placeholder="State" {...errorProps('state')} />
                                    {renderError('state')}
                                </div>
                            </div>
                            <div className="ar-row">
                                <div className="ar-field">
                                    <label htmlFor="zip">{FORM_LABEL_ZIP}</label>
                                    <input id="zip" name="zip" inputMode="numeric" placeholder="Zip code" {...errorProps('zip')} />
                                    {renderError('zip')}
                                </div>
                                <div className="ar-field">
                                    <label htmlFor="phone">{FORM_LABEL_PHONE}</label>
                                    <input id="phone" name="phone" type="tel" placeholder="Phone number" {...errorProps('phone')} />
                                    {renderError('phone')}
                                </div>
                            </div>
                        </fieldset>

                        <button className="ar-submit" type="submit" disabled={sending || submitted}>
                            {submitted ? FORM_SUBMITTED_LABEL : 'Submit'}
                        </button>
                        <p className="ar-status" role="status" aria-live="polite">{status}</p>
                    </form>
                </main>
            </div>

            {showThanks && (
                <div className="ar-modal-backdrop" onClick={() => setShowThanks(false)}>
                    <div
                        className="ar-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="ar-modal-message"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <p id="ar-modal-message" className="ar-modal-message">{FORM_SUCCESS_MESSAGE}</p>
                        <p className="ar-modal-signoff">- {NAME_ONE} &amp; {NAME_TWO}</p>
                        <button ref={closeRef} type="button" className="ar-submit" onClick={() => setShowThanks(false)}>
                            {FORM_SUCCESS_CLOSE}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AddressRequest;
