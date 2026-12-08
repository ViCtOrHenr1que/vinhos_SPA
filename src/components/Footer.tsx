import { Link } from 'react-router';
import { BAR, OPENING_HOURS } from '../data/bar';
import { formatShift } from '../lib/hours';
import { WEEKDAY_NAMES } from '../lib/labels';
import { GlassIcon } from './Icons';

const dayName = (day: number) => WEEKDAY_NAMES[day] ?? '';

/** Calculado uma vez, ao carregar a página, e não a cada renderização. */
const CURRENT_YEAR = new Date().getFullYear();

/** Segunda a domingo, agrupando dias consecutivos com o mesmo horário. */
function summarizeHours(): { days: string; hours: string }[] {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const rows: { first: number; last: number; hours: string }[] = [];
  for (const day of order) {
    const hours = formatShift(OPENING_HOURS[day] ?? null);
    const previous = rows.at(-1);
    if (previous && previous.hours === hours) previous.last = day;
    else rows.push({ first: day, last: day, hours });
  }
  return rows.map(({ first, last, hours }) => ({
    days: first === last ? dayName(first) : `${dayName(first)} a ${dayName(last).toLowerCase()}`,
    hours,
  }));
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div>
          <p className="brand brand--footer">
            <span className="brand__mark">
              <GlassIcon size={20} />
            </span>
            <span className="brand__name">{BAR.name}</span>
          </p>
          <p className="site-footer__text">{BAR.tagline}</p>
          <p className="site-footer__text">{BAR.address}</p>
          <p className="site-footer__text">{BAR.email}</p>
        </div>
        <div>
          <h2 className="site-footer__title">Horários</h2>
          <ul className="site-footer__list">
            {summarizeHours().map((row) => (
              <li key={row.days}>
                <span>{row.days}</span>
                <span>{row.hours}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="site-footer__title">Navegue</h2>
          <ul className="site-footer__links">
            <li>
              <Link to="/carta">Carta de vinhos</Link>
            </li>
            <li>
              <Link to="/harmonizacao">Harmonização e petiscos</Link>
            </li>
            <li>
              <Link to="/eventos">Agenda de eventos</Link>
            </li>
            <li>
              <Link to="/reservas">Reservar mesa</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="container site-footer__bottom">
        <p>
          <strong>Beba com moderação.</strong> Venda e consumo de bebidas alcoólicas proibidos para menores de 18 anos.
        </p>
        <p>
          © {CURRENT_YEAR} {BAR.name}. Projeto acadêmico: estabelecimento, rótulos e anunciantes são fictícios.
        </p>
        <p>
          Versão {__APP_VERSION__} · <span title="Commit que gerou esta versão">{__APP_COMMIT__}</span>
        </p>
      </div>
    </footer>
  );
}
