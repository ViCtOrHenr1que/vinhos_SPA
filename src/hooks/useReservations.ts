import { useCallback, useEffect, useState } from 'react';
import { readJSON, STORAGE_KEYS, writeJSON } from '../lib/storage';
import type { Reservation } from '../types';

const isReservationList = (value: unknown): value is Reservation[] =>
  Array.isArray(value) &&
  value.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as Reservation).code === 'string' &&
      typeof (item as Reservation).date === 'string' &&
      typeof (item as Reservation).time === 'string',
  );

/** Reservas salvas neste navegador (a aplicação não possui backend). */
export function useReservations() {
  const [reservations, setReservations] = useState<Reservation[]>(() =>
    readJSON(STORAGE_KEYS.reservations, [], isReservationList),
  );

  useEffect(() => {
    writeJSON(STORAGE_KEYS.reservations, reservations);
  }, [reservations]);

  const addReservation = useCallback((reservation: Reservation) => {
    setReservations((current) => [...current, reservation]);
  }, []);

  const cancelReservation = useCallback((code: string) => {
    setReservations((current) => current.filter((r) => r.code !== code));
  }, []);

  return { reservations, addReservation, cancelReservation };
}
