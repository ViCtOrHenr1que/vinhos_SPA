import { useState } from 'react';
import { Link } from 'react-router';
import { AdSlot } from '../components/AdSlot';
import { EventCard } from '../components/EventCard';
import { ArrowRightIcon, CalendarIcon, GlassIcon, PinIcon } from '../components/Icons';
import { OpenStatusPill } from '../components/OpenStatusPill';
import { Rating, TypeBadge } from '../components/WineBadges';
import { WineBottle } from '../components/WineBottle';
import { WineGlassArt } from '../components/WineGlassArt';
import { BAR, OPENING_HOURS } from '../data/bar';
import { EVENTS } from '../data/events';
import { DISHES } from '../data/pairing';
import { WINES } from '../data/wines';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getOccurrences } from '../lib/events';
import { formatCurrency } from '../lib/format';
import { formatShift } from '../lib/hours';
import { WEEKDAY_NAMES } from '../lib/labels';
import { getCountries, getWineOfTheWeek } from '../lib/wines';

const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function HomePage() {
  useDocumentTitle();
  const [today] = useState(() => new Date());
  const wine = getWineOfTheWeek(WINES, today);
  const upcoming = getOccurrences(EVENTS, today, 45).slice(0, 3);
  const countries = getCountries(WINES).length;

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__text">
            <p className="eyebrow eyebrow--light">Bar de vinhos desde {BAR.since}</p>
            <h1 className="hero__title">
              Vinhos para beber sem pressa, com <em>petiscos</em> e boa música.
            </h1>
            <p className="hero__lead">
              {WINES.length} rótulos de {countries} países, {DISHES.length} petiscos da casa e uma agenda de degustações
              e música ao vivo toda semana.
            </p>
            <div className="hero__actions">
              <Link to="/carta" className="btn btn--light">
                Ver a carta de vinhos
              </Link>
              <Link to="/reservas" className="btn btn--outline-light">
                Reservar mesa disponivel
              </Link>
            </div>
            <OpenStatusPill tone="dark" />
          </div>
          <WineGlassArt className="hero__art" />
        </div>
      </section>

      <div className="container">
        <AdSlot slot="home-topo" />
      </div>

      {wine && (
        <section className="section" aria-labelledby="vinho-semana">
          <div className="container">
            <article className="spotlight">
              <div className={`spotlight__art wine-card__art--${wine.type}`}>
                <WineBottle type={wine.type} className="spotlight__bottle" />
              </div>
              <div className="spotlight__body">
                <p className="eyebrow" id="vinho-semana">
                  Vinho da semana
                </p>
                <h2 className="spotlight__title">{wine.name}</h2>
                <p className="spotlight__meta">
                  <TypeBadge type={wine.type} /> {wine.region} · {wine.country} <Rating value={wine.rating} />
                </p>
                <p className="spotlight__desc">{wine.description}</p>
                <p className="spotlight__price">
                  {wine.priceGlass !== null && (
                    <>
                      Taça <strong>{formatCurrency(wine.priceGlass)}</strong> ·{' '}
                    </>
                  )}
                  Garrafa <strong>{formatCurrency(wine.priceBottle)}</strong>
                </p>
                <Link to={`/vinhos/${wine.id}`} className="btn btn--primary">
                  Conhecer o rótulo <ArrowRightIcon size={18} />
                </Link>
              </div>
            </article>
          </div>
        </section>
      )}

      <section className="section section--alt" aria-labelledby="destaques">
        <div className="container">
          <h2 className="section__title" id="destaques">
            O que você encontra aqui
          </h2>
          <ul className="feature-grid">
            <li className="feature">
              <GlassIcon size={28} />
              <h3>Carta de vinhos</h3>
              <p>Filtre por estilo, país e preço. Muitos rótulos também são vendidos em taça.</p>
              <Link to="/carta" className="text-link">
                Explorar a carta <ArrowRightIcon size={16} />
              </Link>
            </li>
            <li className="feature">
              <svg className="feature__icon" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M8 12h8M12 8v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <h3>Harmonização</h3>
              <p>Escolha o que vai comer e veja quais vinhos da casa combinam, com o motivo de cada sugestão.</p>
              <Link to="/harmonizacao" className="text-link">
                Montar harmonização <ArrowRightIcon size={16} />
              </Link>
            </li>
            <li className="feature">
              <CalendarIcon size={28} />
              <h3>Agenda</h3>
              <p>Degustações às cegas, jazz às quintas, cursos e eventos especiais da temporada.</p>
              <Link to="/eventos" className="text-link">
                Ver agenda <ArrowRightIcon size={16} />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="proximos">
        <div className="container">
          <div className="section__head">
            <h2 className="section__title" id="proximos">
              Próximos eventos
            </h2>
            <Link to="/eventos" className="text-link">
              Agenda completa <ArrowRightIcon size={16} />
            </Link>
          </div>
          <ul className="event-list event-list--row">
            {upcoming.map((occurrence) => (
              <li key={occurrence.key}>
                <EventCard occurrence={occurrence} compact />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="visite">
        <div className="container visit">
          <div>
            <h2 className="section__title" id="visite">
              Venha nos visitar
            </h2>
            <p className="visit__address">
              <PinIcon size={20} /> {BAR.address}
            </p>
            <div className="callout">
              <strong>Happy hour</strong>
              <p>{BAR.happyHour}</p>
            </div>
            <Link to="/reservas" className="btn btn--primary">
              Reservar mesa
            </Link>
          </div>
          <table className="hours-table">
            <caption>Horário de funcionamento</caption>
            <tbody>
              {WEEK_ORDER.map((day) => (
                <tr key={day} className={day === today.getDay() ? 'is-today' : undefined}>
                  <th scope="row">
                    {WEEKDAY_NAMES[day]}
                    {day === today.getDay() && <span className="sr-only"> (hoje)</span>}
                  </th>
                  <td>{formatShift(OPENING_HOURS[day] ?? null)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
