const PARIS_FORMAT: Intl.DateTimeFormat = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

function capitalise(_word: string): string {
  return _word.charAt(0).toUpperCase() + _word.slice(1);
}

/** The date as the title row of the home screen writes it, in Paris: « Mardi 15 Décembre 2026 » (weekday and month capitalised). */
export function formatDateLabel(_date: Date): string {
  return PARIS_FORMAT.formatToParts(_date)
    .map((_part) => (_part.type === 'weekday' || _part.type === 'month' ? capitalise(_part.value) : _part.value))
    .join('');
}
