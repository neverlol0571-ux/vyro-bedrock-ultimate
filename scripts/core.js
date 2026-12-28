export const TOTEM_DEFAULTS = Object.freeze({
  damage: 7,
  armor: 3,
  toughness: 4,
  regeneration: 10,
  health: 2,
  speed: 12,
  jump: 0,
  knockback: 0,
  attackSpeed: 0,
  fallResistance: 0,
  fireResistance: 0
});

export const TOTEM_FIELDS = Object.freeze([
  ["damage", "Урон"],
  ["armor", "Защита"],
  ["toughness", "Твёрдость брони"],
  ["regeneration", "Регенерация"],
  ["health", "Доп. здоровье"],
  ["speed", "Скорость"],
  ["jump", "Прыгучесть"],
  ["knockback", "Сопротивление отбрасыванию"],
  ["attackSpeed", "Скорость атаки"],
  ["fallResistance", "Защита от падения"],
  ["fireResistance", "Защита от огня"]
]);

export function parseMagnitude(value) {
  const parsed = Number.parseInt(String(value), 10);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(-30, Math.min(30, parsed));
}

export function sanitizeTotemConfig(input = {}) {
  const result = {};
  for (const [key] of TOTEM_FIELDS) result[key] = parseMagnitude(input[key] ?? TOTEM_DEFAULTS[key] ?? 0);
  return result;
}

export function isTotem(typeId) {
  return typeId === "minecraft:totem_of_undying";
}

export function getEnchantLevel(value, maximum = 255) {
  const level = Number.parseInt(String(value), 10);
  if (!Number.isInteger(level)) return null;
  if (level < 1 || level > maximum) return null;
  return level;
}
