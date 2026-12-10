const amountFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0
});

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
});

const dateTimeFormatter = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'short',
  timeStyle: 'short'
});

export function formatMontantAr(montant: number): string {
  return `${amountFormatter.format(montant)} Ar`;
}

export function formatDateIso(value: string): string {
  const dateOnlyParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = dateOnlyParts
    ? new Date(
        Date.UTC(
          Number(dateOnlyParts[1]),
          Number(dateOnlyParts[2]) - 1,
          Number(dateOnlyParts[3])
        )
      )
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Date ISO invalide : ${value}`);
  }

  if (
    dateOnlyParts &&
    (date.getUTCFullYear() !== Number(dateOnlyParts[1]) ||
      date.getUTCMonth() + 1 !== Number(dateOnlyParts[2]) ||
      date.getUTCDate() !== Number(dateOnlyParts[3]))
  ) {
    throw new RangeError(`Date ISO invalide : ${value}`);
  }

  return dateFormatter.format(date);
}

export function formatDateTimeIso(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Horodatage ISO invalide : ${value}`);
  }

  return dateTimeFormatter.format(date);
}
