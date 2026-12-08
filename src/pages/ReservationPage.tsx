import { useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { CalendarIcon, CheckIcon, ClockIcon, UsersIcon } from '../components/Icons';
import { PageHeader } from '../components/PageHeader';
import { EVENTS } from '../data/events';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useReservations } from '../hooks/useReservations';
import { formatLongDate, parseISODate } from '../lib/dates';
import { formatClock, formatPhone } from '../lib/format';
import { getTimeSlots } from '../lib/hours';
import { OCCASIONS, SEATING_LABELS } from '../lib/labels';
import {
  createReservation,
  EMPTY_RESERVATION,
  getAvailableSlots,
  getBookingWindow,
  getUpcomingReservations,
  LARGE_GROUP,
  MAX_NOTES_LENGTH,
  MAX_PEOPLE,
  MIN_NOTICE_MINUTES,
  validateReservation,
} from '../lib/reservation';
import type { Reservation, ReservationInput, Seating } from '../types';

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="field__error">
      {message}
    </p>
  ) : null;
}

const PEOPLE_OPTIONS = Array.from({ length: MAX_PEOPLE }, (_, i) => i + 1);

export function ReservationPage() {
  useDocumentTitle('Reservas');
  const [params] = useSearchParams();
  const [now] = useState(() => new Date());
  const formRef = useRef<HTMLFormElement>(null);
  const { reservations, addReservation, cancelReservation } = useReservations();

  const eventDate = params.get('data') ?? '';
  const event = EVENTS.find((e) => e.id === params.get('evento'));

  const [form, setForm] = useState<ReservationInput>(() => ({
    ...EMPTY_RESERVATION,
    date: eventDate,
    time: params.get('horario') ?? '',
  }));
  const [attempted, setAttempted] = useState(false);
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);
  const [pendingCancel, setPendingCancel] = useState<string | null>(null);

  // Os erros são derivados do formulário: aparecem após a primeira tentativa de envio.
  const errors = attempted ? validateReservation(form, now) : {};
  const linkedEvent = event && form.date === eventDate ? event : undefined;
  const bookingWindow = getBookingWindow(now);
  const slots = getAvailableSlots(form.date, now);
  const selectedDate = parseISODate(form.date);
  const isClosedDay = selectedDate !== null && getTimeSlots(selectedDate).length === 0;
  const upcoming = getUpcomingReservations(reservations, now);

  const set = <K extends keyof ReservationInput>(key: K, value: ReservationInput[K]) => {
    setForm((previous) => {
      const next = { ...previous, [key]: value };
      if (key === 'date' && !getAvailableSlots(next.date, now).includes(next.time)) {
        next.time = '';
      }
      return next;
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAttempted(true);
    const firstInvalid = Object.keys(validateReservation(form, now))[0];
    if (firstInvalid) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus());
      return;
    }
    const reservation = createReservation({ ...form, eventId: linkedEvent?.id }, new Date());
    addReservation(reservation);
    setConfirmed(reservation);
    setForm(EMPTY_RESERVATION);
    setAttempted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const describedBy = (field: keyof ReservationInput) => (errors[field] ? `erro-${field}` : undefined);

  return (
    <>
      <PageHeader
        eyebrow="Reservas"
        title="Reserve sua mesa"
        lead="Reservas online para até 12 pessoas, com até 60 dias de antecedência. Tolerância de 15 minutos."
      />

      <section className="section section--tight">
        <div className="container reservation">
          <div className="reservation__main">
            {confirmed ? (
              <div className="confirmation" role="status">
                <span className="confirmation__icon">
                  <CheckIcon size={28} />
                </span>
                <h2>Reserva registrada!</h2>
                <p>
                  Código da reserva: <strong className="confirmation__code">{confirmed.code}</strong>
                </p>
                <ul className="confirmation__details">
                  <li>
                    <CalendarIcon size={18} /> {formatLongDate(confirmed.date)}
                  </li>
                  <li>
                    <ClockIcon size={18} /> {formatClock(confirmed.time)}
                  </li>
                  <li>
                    <UsersIcon size={18} /> {confirmed.people} {confirmed.people === 1 ? 'pessoa' : 'pessoas'} ·{' '}
                    {SEATING_LABELS[confirmed.seating]}
                  </li>
                </ul>
                {confirmed.people > LARGE_GROUP && (
                  <p className="confirmation__note">Para grupos grandes, entraremos em contato para confirmar.</p>
                )}
                <p className="confirmation__note">
                  Demonstração: sem servidor, a reserva fica salva apenas neste navegador. Em produção, a confirmação
                  seria enviada para <strong>{confirmed.email}</strong>.
                </p>
                <button type="button" className="btn btn--primary" onClick={() => setConfirmed(null)}>
                  Fazer outra reserva
                </button>
              </div>
            ) : (
              <form ref={formRef} className="card form" noValidate onSubmit={handleSubmit}>
                {linkedEvent && (
                  <div className="callout callout--wine">
                    <strong>Reserva para o evento</strong>
                    <p>
                      {linkedEvent.title} · {formatLongDate(eventDate)}, {formatClock(linkedEvent.time)}
                    </p>
                  </div>
                )}

                {attempted && Object.keys(errors).length > 0 && (
                  <p className="form__summary" role="alert">
                    Revise os campos destacados para concluir a reserva.
                  </p>
                )}

                <div className="form__grid">
                  <div className="field field--full">
                    <label htmlFor="name">Nome completo</label>
                    <input
                      id="name"
                      name="name"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => set('name', e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={describedBy('name')}
                    />
                    <FieldError id="erro-name" message={errors.name} />
                  </div>

                  <div className="field">
                    <label htmlFor="email">E-mail</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => set('email', e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={describedBy('email')}
                    />
                    <FieldError id="erro-email" message={errors.email} />
                  </div>

                  <div className="field">
                    <label htmlFor="phone">Telefone</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      placeholder="(51) 99999-8888"
                      value={form.phone}
                      onChange={(e) => set('phone', formatPhone(e.target.value))}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={describedBy('phone')}
                    />
                    <FieldError id="erro-phone" message={errors.phone} />
                  </div>

                  <div className="field">
                    <label htmlFor="date">Data</label>
                    <input
                      id="date"
                      name="date"
                      type="date"
                      min={bookingWindow.min}
                      max={bookingWindow.max}
                      value={form.date}
                      onChange={(e) => set('date', e.target.value)}
                      aria-invalid={Boolean(errors.date)}
                      aria-describedby={errors.date ? 'erro-date' : 'ajuda-date'}
                    />
                    {errors.date ? (
                      <FieldError id="erro-date" message={errors.date} />
                    ) : (
                      <p id="ajuda-date" className="field__hint">
                        {isClosedDay ? 'Fechado às segundas-feiras.' : 'De terça a domingo.'}
                      </p>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="time">Horário</label>
                    <select
                      id="time"
                      name="time"
                      value={form.time}
                      onChange={(e) => set('time', e.target.value)}
                      disabled={slots.length === 0}
                      aria-invalid={Boolean(errors.time)}
                      aria-describedby={errors.time ? 'erro-time' : 'ajuda-time'}
                    >
                      <option value="">{slots.length === 0 ? 'Escolha uma data válida' : 'Selecione'}</option>
                      {slots.map((slot) => (
                        <option key={slot} value={slot}>
                          {formatClock(slot)}
                        </option>
                      ))}
                    </select>
                    {errors.time ? (
                      <FieldError id="erro-time" message={errors.time} />
                    ) : (
                      <p id="ajuda-time" className="field__hint">
                        Para hoje, mínimo de {MIN_NOTICE_MINUTES} minutos de antecedência.
                      </p>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="people">Pessoas</label>
                    <select
                      id="people"
                      name="people"
                      value={form.people}
                      onChange={(e) => set('people', Number(e.target.value))}
                      aria-invalid={Boolean(errors.people)}
                      aria-describedby={describedBy('people')}
                    >
                      {PEOPLE_OPTIONS.map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'pessoa' : 'pessoas'}
                        </option>
                      ))}
                    </select>
                    <FieldError id="erro-people" message={errors.people} />
                    {form.people > LARGE_GROUP && (
                      <p className="field__hint">Grupos acima de {LARGE_GROUP} pessoas são confirmados por telefone.</p>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="occasion">Ocasião (opcional)</label>
                    <select
                      id="occasion"
                      name="occasion"
                      value={form.occasion}
                      onChange={(e) => set('occasion', e.target.value)}
                    >
                      <option value="">Nenhuma em especial</option>
                      {OCCASIONS.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>

                  <fieldset className="field field--full">
                    <legend>Ambiente</legend>
                    <div className="segmented">
                      {(Object.keys(SEATING_LABELS) as Seating[]).map((seating) => (
                        <label key={seating} className="segmented__option">
                          <input
                            type="radio"
                            name="seating"
                            value={seating}
                            checked={form.seating === seating}
                            onChange={() => set('seating', seating)}
                          />
                          <span>{SEATING_LABELS[seating]}</span>
                        </label>
                      ))}
                    </div>
                    <FieldError id="erro-seating" message={errors.seating} />
                  </fieldset>

                  <div className="field field--full">
                    <label htmlFor="notes">Observações (opcional)</label>
                    <textarea
                      id="notes"
                      name="notes"
                      rows={3}
                      maxLength={MAX_NOTES_LENGTH}
                      placeholder="Restrições alimentares, cadeira para bebê, preferência de mesa…"
                      value={form.notes}
                      onChange={(e) => set('notes', e.target.value)}
                      aria-invalid={Boolean(errors.notes)}
                      aria-describedby="contador-notes"
                    />
                    <p id="contador-notes" className="field__hint field__hint--right">
                      {form.notes.length}/{MAX_NOTES_LENGTH}
                    </p>
                    <FieldError id="erro-notes" message={errors.notes} />
                  </div>
                </div>

                <button type="submit" className="btn btn--primary btn--block">
                  Confirmar reserva
                </button>
              </form>
            )}
          </div>

          <aside className="reservation__aside">
            <div className="card">
              <h2 className="card__title">Minhas reservas</h2>
              {upcoming.length === 0 ? (
                <p className="muted">Você ainda não tem reservas futuras neste dispositivo.</p>
              ) : (
                <ul className="my-reservations">
                  {upcoming.map((r) => (
                    <li key={r.code}>
                      <div>
                        <strong>{formatLongDate(r.date)}</strong>
                        <span>
                          {formatClock(r.time)} · {r.people} {r.people === 1 ? 'pessoa' : 'pessoas'} · {r.code}
                        </span>
                      </div>
                      {pendingCancel === r.code ? (
                        <span className="my-reservations__confirm">
                          <button
                            type="button"
                            className="text-button text-button--danger"
                            onClick={() => {
                              cancelReservation(r.code);
                              setPendingCancel(null);
                            }}
                          >
                            Confirmar
                          </button>
                          <button type="button" className="text-button" onClick={() => setPendingCancel(null)}>
                            Manter
                          </button>
                        </span>
                      ) : (
                        <button type="button" className="text-button" onClick={() => setPendingCancel(r.code)}>
                          Cancelar
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card card--soft">
              <h2 className="card__title">Bom saber</h2>
              <ul className="policy-list">
                <li>Mesas são mantidas por 15 minutos após o horário reservado.</li>
                <li>A última reserva do dia é aceita 1h30 antes do fechamento.</li>
                <li>Grupos acima de {LARGE_GROUP} pessoas recebem confirmação por telefone.</li>
                <li>Rolha: R$ 60 por garrafa trazida (limite de 2 por mesa).</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
