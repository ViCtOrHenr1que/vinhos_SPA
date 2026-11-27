import { Link } from 'react-router';
import { formatMonthShort, formatWeekdayShort } from '../lib/dates';
import { formatClock, formatCurrency } from '../lib/format';
import { EVENT_KIND_LABELS } from '../lib/labels';
import type { EventOccurrence } from '../types';
import { ClockIcon } from './Icons';

export function EventCard({ occurrence, compact = false }: { occurrence: EventOccurrence; compact?: boolean }) {
  const { event, date } = occurrence;
  const day = Number(date.slice(8, 10));
  const price = event.price === null ? 'Entrada franca' : formatCurrency(event.price);

  return (
    <article className={`event-card${compact ? ' event-card--compact' : ''}`}>
      <time className="event-card__date" dateTime={`${date}T${event.time}`}>
        <span className="event-card__weekday">{formatWeekdayShort(date)}</span>
        <span className="event-card__day">{day}</span>
        <span className="event-card__month">{formatMonthShort(date)}</span>
      </time>
      <div className="event-card__body">
        <p className="event-card__kind">
          <span className={`kind-dot kind-dot--${event.kind}`} aria-hidden="true" />
          {EVENT_KIND_LABELS[event.kind]}
          {event.schedule.type === 'weekly' && <span className="event-card__recurring">· toda semana</span>}
        </p>
        <h3 className="event-card__title">{event.title}</h3>
        {!compact && <p className="event-card__desc">{event.description}</p>}
        <p className="event-card__info">
          <span>
            <ClockIcon size={16} /> {formatClock(event.time)}
          </span>
          <span>
            <strong>{price}</strong>
            {event.price !== null && event.priceNote ? ` ${event.priceNote}` : ''}
          </span>
        </p>
      </div>
      {!compact && (
        <Link
          className="btn btn--primary event-card__cta"
          to={`/reservas?data=${date}&horario=${event.time}&evento=${event.id}`}
        >
          Reservar mesa
        </Link>
      )}
    </article>
  );
}
