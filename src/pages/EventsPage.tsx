import { useMemo, useState } from 'react';
import { AdSlot } from '../components/AdSlot';
import { EmptyState } from '../components/EmptyState';
import { EventCard } from '../components/EventCard';
import { PageHeader } from '../components/PageHeader';
import { EVENTS } from '../data/events';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { filterByKind, getOccurrences, groupByMonth } from '../lib/events';
import { EVENT_KIND_LABELS } from '../lib/labels';
import type { EventKind } from '../types';

/** Janela da agenda exibida, em dias. */
const AGENDA_DAYS = 60;
const KINDS = ['todos', ...(Object.keys(EVENT_KIND_LABELS) as EventKind[])] as const;

export function EventsPage() {
  useDocumentTitle('Agenda');
  const [kind, setKind] = useState<EventKind | 'todos'>('todos');
  const [today] = useState(() => new Date());

  const occurrences = useMemo(() => getOccurrences(EVENTS, today, AGENDA_DAYS), [today]);
  const groups = useMemo(() => groupByMonth(filterByKind(occurrences, kind)), [occurrences, kind]);

  return (
    <>
      <PageHeader
        eyebrow="Agenda"
        title="Degustações, música e cursos"
        lead={`Programação dos próximos ${AGENDA_DAYS} dias. Eventos com vagas limitadas: reserve sua mesa com antecedência.`}
      />

      <section className="section section--tight">
        <div className="container">
          <fieldset className="chips chips--wrap">
            <legend className="sr-only">Tipo de evento</legend>
            {KINDS.map((k) => (
              <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>
                {k === 'todos' ? 'Todos' : EVENT_KIND_LABELS[k]}
              </button>
            ))}
          </fieldset>

          {groups.length === 0 ? (
            <EmptyState title="Nenhum evento deste tipo no período">
              <p>Veja as outras categorias ou volte em breve: a agenda é atualizada toda semana.</p>
            </EmptyState>
          ) : (
            groups.map((group, index) => (
              <section key={group.key} className="month-group" aria-labelledby={`mes-${group.key}`}>
                <h2 className="month-group__title" id={`mes-${group.key}`}>
                  {group.label}
                </h2>
                <ul className="event-list">
                  {group.items.map((occurrence) => (
                    <li key={occurrence.key}>
                      <EventCard occurrence={occurrence} />
                    </li>
                  ))}
                </ul>
                {index === 0 && <AdSlot slot="agenda" />}
              </section>
            ))
          )}
        </div>
      </section>
    </>
  );
}
