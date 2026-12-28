import test from "node:test";
import assert from "node:assert/strict";
import { parseMagnitude, sanitizeTotemConfig, isTotem, getEnchantLevel } from "../scripts/core.js";

test("totem magnitudes clamp to -30..30", () => {
  assert.equal(parseMagnitude("42"), 30);
  assert.equal(parseMagnitude("-42"), -30);
  assert.equal(parseMagnitude("nope"), 0);
});

test("totem config always contains normalized fields", () => {
  const config = sanitizeTotemConfig({ damage: 7, speed: -12, armor: 999 });
  assert.equal(config.damage, 7);
  assert.equal(config.speed, -12);
  assert.equal(config.armor, 30);
  assert.equal(config.regeneration, 10);
});

test("totem type detection is exact", () => {
  assert.equal(isTotem("minecraft:totem_of_undying"), true);
  assert.equal(isTotem("minecraft:stick"), false);
});

test("enchantment level validation accepts 1..255", () => {
  assert.equal(getEnchantLevel("255"), 255);
  assert.equal(getEnchantLevel("0"), null);
  assert.equal(getEnchantLevel("256"), null);
});
