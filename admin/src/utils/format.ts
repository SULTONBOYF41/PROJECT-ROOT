const currencyFormatter = new Intl.NumberFormat("uz-UZ", {
  style: "currency",
  currency: "UZS",
  maximumFractionDigits: 0
});

const dateFormatter = new Intl.DateTimeFormat("uz-UZ", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit"
});

export function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

export function formatDateTime(value?: string | number | Date) {
  if (!value) {
    return "--";
  }

  try {
    return dateFormatter.format(new Date(value));
  } catch (error) {
    console.error("Failed to format date", error);
    return String(value);
  }
}

export function formatStatus(status: string) {
  const map: Record<string, string> = {
    pending: "Kutilmoqda",
    in_progress: "Jarayonda",
    completed: "Yakunlangan",
    cancelled: "Bekor qilingan"
  };

  return map[status] ?? status;
}

export function formatSource(source?: string) {
  const map: Record<string, string> = {
    in_store: "Do'konda",
    website: "Veb-sayt",
    mobile_app: "Mobil ilova",
    telegram: "Telegram",
    other: "Boshqa"
  };

  return source ? (map[source] ?? source) : "—";
}
