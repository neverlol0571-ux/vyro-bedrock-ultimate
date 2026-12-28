import {
  world,
  system,
  EquipmentSlot,
  CustomCommandParamType,
  CustomCommandPermissionLevel,
  EnchantmentTypes
} from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { TOTEM_DEFAULTS, TOTEM_FIELDS, sanitizeTotemConfig, isTotem, getEnchantLevel } from "./core.js";

const PREFIX = "§5[VYRO]§r ";
const CONFIG_KEY = "vyro:totem_config";
const ENCHANTMENTS = [
  ["protection", "Защита"], ["fire_protection", "Огнеупорность"],
  ["feather_falling", "Невесомость"], ["blast_protection", "Взрывоустойчивость"],
  ["projectile_protection", "Защита от снарядов"], ["thorns", "Шипы"],
  ["respiration", "Подводное дыхание"], ["depth_strider", "Подводная ходьба"],
  ["aqua_affinity", "Родственная стихия"], ["sharpness", "Острота"],
  ["smite", "Небесная кара"], ["bane_of_arthropods", "Бич членистоногих"],
  ["knockback", "Отбрасывание"], ["fire_aspect", "Заговор огня"],
  ["looting", "Добыча"], ["efficiency", "Эффективность"],
  ["silk_touch", "Шёлковое касание"], ["unbreaking", "Прочность"],
  ["fortune", "Удача"], ["power", "Сила"],
  ["punch", "Откидывание"], ["flame", "Горящая стрела"],
  ["infinity", "Бесконечность"], ["luck_of_the_sea", "Морская удача"],
  ["lure", "Приманка"], ["loyalty", "Верность"],
  ["impaling", "Пронзатель"], ["riptide", "Тягун"],
  ["channeling", "Громовержец"], ["multishot", "Тройной выстрел"],
  ["piercing", "Пронзающая стрела"], ["quick_charge", "Быстрая перезарядка"],
  ["soul_speed", "Скорость души"], ["swift_sneak", "Проворство"],
  ["mending", "Починка"], ["vanishing_curse", "Проклятие утраты"],
  ["binding_curse", "Проклятие несъёмности"], ["density", "Плотность"],
  ["breach", "Пробитие"], ["wind_burst", "Порыв ветра"]
];

function sourcePlayer(origin) {
  const entity = origin?.sourceEntity;
  return entity?.typeId === "minecraft:player" ? entity : undefined;
}

function isAdmin(player) {
  try { return player.isOp(); } catch { return false; }
}

function adminOnly(player) {
  if (!isAdmin(player)) {
    player.sendMessage(PREFIX + "Эта настройка доступна только оператору мира.");
    return false;
  }
  return true;
}

function mainHand(player) {
  const inv = player.getComponent("minecraft:inventory")?.container;
  if (!inv) return undefined;
  return { inv, slot: player.selectedSlotIndex, item: inv.getItem(player.selectedSlotIndex) };
}

async function showMainMenu(player) {
  if (!adminOnly(player)) return;
  const form = new ActionFormData()
    .title("§l§5VYRO ULTIMATE")
    .body("§7Панель управления аддоном\n\n§fВыбери нужный раздел.")
    .button("§lТорговцы\n§8Управление и настройка")
    .button("§lЗачарования\n§8Предмет в основной руке")
    .button("§lТотемы\n§8Эффекты предмета в левой руке")
    .button("§lИнформация о возможностях");
  const response = await form.show(player);
  if (response.canceled) return;
  if (response.selection === 0) return showTradeMenu(player);
  if (response.selection === 1) return showEnchantMenu(player);
  if (response.selection === 2) return showTotemMenu(player);
  player.sendMessage(PREFIX + "VYRO Ultimate Bedrock · версия 0.1.0");
}

async function showTradeMenu(player) {
  if (!adminOnly(player)) return;
  const form = new ActionFormData()
    .title("§l§5VYRO · ТОРГОВЦЫ")
    .body("§7Раздел подготовки пользовательских торговцев.\n\n§eВажно: текущая стабильная Script API не предоставляет способ заменить стандартный экран торговли жителя и напрямую перетаскивать предметы из инвентаря в его слоты. Поэтому этот экран пока не выдаёт фиктивную настройку торговли. Основа сохранения данных и совместимый интерфейс будут добавлены отдельным модулем.")
    .button("Выбрать ближайшего жителя")
    .button("Назад");
  const response = await form.show(player);
  if (response.canceled || response.selection === 1) return showMainMenu(player);
  const candidates = player.dimension.getEntities({ type: "minecraft:villager", location: player.location, maxDistance: 8 });
  if (!candidates.length) {
    player.sendMessage(PREFIX + "В радиусе 8 блоков нет обычного жителя.");
    return;
  }
  let nearest = candidates[0];
  let nearestDistance = Infinity;
  for (const villager of candidates) {
    const dx = villager.location.x - player.location.x;
    const dy = villager.location.y - player.location.y;
    const dz = villager.location.z - player.location.z;
    const distance = dx * dx + dy * dy + dz * dz;
    if (distance < nearestDistance) { nearest = villager; nearestDistance = distance; }
  }
  try {
    nearest.setDynamicProperty("vyro:custom_villager", true);
    nearest.nameTag = "§5VYRO Trader";
    player.sendMessage(PREFIX + "Житель помечен как VYRO Trader. Данные метки сохраняются вместе с миром.");
    player.sendMessage(PREFIX + "Полноценные пользовательские офферы и стандартные inventory-слоты ещё не реализованы — не считаю эту функцию готовой.");
  } catch (error) {
    player.sendMessage(PREFIX + "Не удалось изменить жителя: " + String(error));
  }
}

async function showEnchantMenu(player) {
  if (!adminOnly(player)) return;
  const held = mainHand(player);
  if (!held?.item) {
    player.sendMessage(PREFIX + "Сначала возьми предмет в основную руку.");
    return;
  }
  const form = new ModalFormData().title("§l§5VYRO · ЗАЧАРОВАНИЯ");
  form.label("Выбери чары и укажи уровень от 1 до 255. Движок может ограничивать реальные уровни и несовместимые комбинации.");
  for (const [id, label] of ENCHANTMENTS) {
    form.toggle(label + " (" + id + ")", false);
    form.textField("Уровень · " + label, "1–255", "1");
  }
  const response = await form.show(player);
  if (response.canceled) return;
  const values = response.formValues ?? [];
  const selected = [];
  for (let i = 0; i < ENCHANTMENTS.length; i++) {
    if (values[i * 2] !== true) continue;
    const level = getEnchantLevel(values[i * 2 + 1], 255);
    if (level === null) {
      player.sendMessage(PREFIX + "Некорректный уровень у зачарования «" + ENCHANTMENTS[i][1] + "». Допустимо 1–255.");
      return;
    }
    selected.push({ id: ENCHANTMENTS[i][0], level, label: ENCHANTMENTS[i][1] });
  }
  if (!selected.length) {
    player.sendMessage(PREFIX + "Ничего не выбрано.");
    return;
  }
  const enchantable = held.item.getComponent("minecraft:enchantable");
  if (!enchantable) {
    player.sendMessage(PREFIX + "Этот предмет не поддерживает стандартный компонент зачарований. Нужен отдельный совместимый механизм.");
    return;
  }
  let applied = 0;
  const rejected = [];
  for (const entry of selected) {
    try {
      const type = EnchantmentTypes.get(entry.id);
      if (!type) { rejected.push(entry.label + ": неизвестно в этой версии"); continue; }
      enchantable.addEnchantment({ type, level: entry.level });
      applied++;
    } catch (error) {
      rejected.push(entry.label + " " + entry.level + ": " + String(error).slice(0, 120));
    }
  }
  if (applied > 0) held.inv.setItem(held.slot, held.item);
  player.sendMessage(PREFIX + "Успешно применено: " + applied + " из " + selected.length + ".");
  if (rejected.length) player.sendMessage(PREFIX + "Ограничения движка: " + rejected.slice(0, 5).join(" | "));
}

function readTotemConfig(player) {
  try {
    const raw = player.getDynamicProperty(CONFIG_KEY);
    return sanitizeTotemConfig(raw ? JSON.parse(raw) : TOTEM_DEFAULTS);
  } catch {
    return { ...TOTEM_DEFAULTS };
  }
}

async function showTotemMenu(player) {
  if (!adminOnly(player)) return;
  const held = mainHand(player);
  if (!held?.item || !isTotem(held.item.typeId)) {
    player.sendMessage(PREFIX + "Возьми тотем бессмертия в основную руку и повтори команду.");
    return;
  }
  const current = readTotemConfig(player);
  const form = new ModalFormData().title("§l§5VYRO · НАСТРОЙКА ТОТЕМА");
  form.label("Значения от −30 до +30. Эффекты включаются, пока тотем находится во второй руке.");
  for (const [key, label] of TOTEM_FIELDS) {
    form.textField(label, "−30 … +30", String(current[key]));
  }
  const response = await form.show(player);
  if (response.canceled) return;
  const values = response.formValues ?? [];
  const next = {};
  for (let i = 0; i < TOTEM_FIELDS.length; i++) next[TOTEM_FIELDS[i][0]] = values[i];
  const clean = sanitizeTotemConfig(next);
  player.setDynamicProperty(CONFIG_KEY, JSON.stringify(clean));
  player.sendMessage(PREFIX + "Настройки тотема сохранены для этого игрока.");
}

function effect(player, id, magnitude, beneficialAmplifier = magnitude - 1) {
  if (!magnitude) return;
  const amplifier = Math.min(29, Math.max(0, Math.abs(magnitude) - 1));
  try {
    if (magnitude > 0) player.addEffect(id, 50, { amplifier: beneficialAmplifier >= 0 ? Math.min(29, beneficialAmplifier) : amplifier, showParticles: false });
    else player.addEffect("weakness", 50, { amplifier, showParticles: false });
  } catch { /* An unsupported effect is skipped safely on this engine build. */ }
}

function applyTotemEffects(player, config) {
  const signed = (key) => config[key];
  effect(player, "strength", signed("damage"));
  effect(player, "resistance", signed("armor"));
  effect(player, "resistance", signed("toughness"));
  effect(player, "regeneration", signed("regeneration"));
  effect(player, "health_boost", signed("health"));
  effect(player, "speed", signed("speed"));
  effect(player, "jump_boost", signed("jump"));
  effect(player, "slow_falling", signed("fallResistance"));
  effect(player, "fire_resistance", signed("fireResistance"));
  if (signed("knockback") !== 0 || signed("attackSpeed") !== 0) {
    // These two values need native attribute modifiers; potion effects are not an equivalent substitute.
    // They are retained in the saved config until a supported implementation is available.
  }
}

function tickTotems() {
  for (const player of world.getPlayers()) {
    try {
      const equippable = player.getComponent("minecraft:equippable");
      const offhand = equippable?.getEquipment(EquipmentSlot.Offhand);
      if (offhand && isTotem(offhand.typeId)) applyTotemEffects(player, readTotemConfig(player));
    } catch { /* A player can leave or change dimension during this tick. */ }
  }
}

function registerCommands() {
  system.beforeEvents.startup.subscribe((event) => {
    const registry = event.customCommandRegistry;
    const commands = [
      ["vyro:menu2", "VYRO: управление пользовательскими торговцами", showMainMenu],
      ["vyro:mune1", "VYRO: зачарования предмета в основной руке", showEnchantMenu],
      ["vyro:mune3", "VYRO: настройка тотема в основной руке", showTotemMenu]
    ];
    for (const [name, description, handler] of commands) {
      registry.registerCommand({
        name,
        description,
        permissionLevel: CustomCommandPermissionLevel.Admin
      }, (origin) => {
        const player = sourcePlayer(origin);
        if (!player) return { status: 0, message: "This command must be run by a player." };
        system.run(() => handler(player).catch((error) => player.sendMessage(PREFIX + "Ошибка меню: " + String(error))));
        return { status: 1, message: "VYRO menu opened." };
      });
    }
  });
}

registerCommands();
system.runInterval(tickTotems, 20);
world.afterEvents.worldLoad?.subscribe(() => {
  world.sendMessage(PREFIX + "VYRO Ultimate Bedrock загружен. Команды: /vyro:menu2, /vyro:mune1, /vyro:mune3.");
});
