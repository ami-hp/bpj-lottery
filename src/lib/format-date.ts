import "server-only";

const timeZone = process.env.APP_TIME_ZONE ?? "UTC";

const dateFormatter = new Intl.DateTimeFormat(
    "en-GB",
    {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone,
    }
);

const dateTimeFormatter = new Intl.DateTimeFormat(
    "en-GB",
    {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone,
    }
);

export function formatDate(
    value: Date | string
): string {
    return dateFormatter.format(new Date(value));
}

export function formatDateTime(
    value: Date | string
): string {
    return dateTimeFormatter.format(new Date(value));
}

export function getAppTimeZone(): string {
    return timeZone;
}