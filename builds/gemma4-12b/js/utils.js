export function getDateString(date) {
    const offset = date.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(date - offset)).toISOString().split('T')[0];
    return localISOTime;
}
