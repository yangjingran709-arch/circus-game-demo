// Fixed identities in the original eight-seat order, also used to migrate numeric saves.
export const audienceSeatIds = [
  'row-1-left', 'row-1-right', 'row-2-left', 'row-2-right',
  'row-3-left', 'row-3-right', 'row-4-left', 'row-4-right',
] as const;
export type AudienceSeatId = typeof audienceSeatIds[number];

export function normalizeAudienceSeats(entries: readonly unknown[]): AudienceSeatId[] {
  return [...new Set(entries.flatMap(entry => {
    const id = typeof entry === 'number' ? audienceSeatIds[entry] : audienceSeatIds.find(value => value === entry);
    return id ? [id] : [];
  }))];
}
