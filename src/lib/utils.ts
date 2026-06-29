export function slugifyText(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 48);
}

export function sanitizeFileSegment(input: string) {
  return slugifyText(input).replace(/[^\w\u4e00-\u9fa5-]/g, "-") || "untitled";
}

export function formatDateTime(value?: Date | string | null) {
  if (!value) {
    return "未记录";
  }

  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatEnumLabel(input: string) {
  return input
    .toLowerCase()
    .split("_")
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(" ");
}

export function splitMultiline(input?: string | null) {
  if (!input) {
    return [];
  }

  return input
    .split(/\r?\n|,|，|、/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function asInt(input: FormDataEntryValue | null, fallback: number) {
  const parsed = Number(input);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function truncate(input: string, maxLength: number) {
  if (input.length <= maxLength) {
    return input;
  }

  return `${input.slice(0, maxLength)}...`;
}
