export function projectRoomId(name: string, suffix: string) {
  const slug = Array.from(name.normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-"))
    .slice(0, 80).join("").replace(/^-|-$/g, "");

  return slug ? `${slug}-${suffix}` : "";
}
