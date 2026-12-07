/** French number formatting for points: 12.5 → "12,5", 3 → "3". */
export function formatPoints(value: number, opts: { signed?: boolean; decimals?: number } = {}): string {
    const { signed = false, decimals = 1 } = opts;
    const rounded = Number(value.toFixed(decimals));
    const abs = Math.abs(rounded);
    const body = (Number.isInteger(abs) ? abs.toString() : abs.toFixed(decimals)).replace('.', ',');
    if (rounded < 0) return `−${body}`;
    return signed && rounded > 0 ? `+${body}` : body;
}

const pad = (n: number) => n.toString().padStart(2, '0');

function startOfDay(d: Date): number {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

/** "Aujourd'hui, 14:32" · "Hier, 09:10" · "12 mars, 18:00" */
export function formatRelativeDate(iso: string): string {
    const date = new Date(iso);
    const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
    const dayDiff = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86_400_000);
    if (dayDiff === 0) return `Aujourd’hui, ${time}`;
    if (dayDiff === 1) return `Hier, ${time}`;
    const sameYear = date.getFullYear() === new Date().getFullYear();
    return `${date.getDate()} ${MONTHS[date.getMonth()]}${sameYear ? '' : ` ${date.getFullYear()}`}, ${time}`;
}

/** "12 mars 2026 à 14:32" */
export function formatFullDate(iso: string): string {
    const date = new Date(iso);
    return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()} à ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function initial(name?: string | null): string {
    return name?.trim().charAt(0).toUpperCase() || '?';
}
