export function prettyDate(dateString: string | null) {
  if (!dateString) {
    return "";
  }

  const parsed = new Date(`${dateString}T00:00:00`);
  return parsed.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function relativeNoteLabel(dateString: string | null) {
  if (!dateString) {
    return "";
  }

  const target = new Date(`${dateString}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diffDays === 0) {
    return "Today";
  }
  if (diffDays === -1) {
    return "Yesterday";
  }
  if (diffDays === 1) {
    return "Tomorrow";
  }
  return prettyDate(dateString);
}
