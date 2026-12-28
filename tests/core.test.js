import test from "node:test";import assert from "node:assert/strict";import {parseMagnitude,sanitizeTotemConfig,isTotem,getEnchantLevel,serializeTotemConfig,deserializeTotemConfig,totemLore} from "../scripts/core.js";
test("magnitudes clamp",()=>{assert.equal(parseMagnitude("42"),30);assert.equal(parseMagnitude("-42"),-30);assert.equal(parseMagnitude("x"),0);});
test("totem config normalizes",()=>{const c=sanitizeTotemConfig({speed:-12,armor:999});assert.equal(c.speed,-12);assert.equal(c.armor,30);assert.equal(c.regeneration,10);assert.equal(c.health,2);});
test("totem config round trips",()=>{const source={speed:-12,armor:8,regeneration:4};assert.deepEqual(deserializeTotemConfig(serializeTotemConfig(source)),sanitizeTotemConfig(source));});
test("bad serialized config falls back safely",()=>{assert.equal(deserializeTotemConfig("{bad").armor,3);});
test("totem id is exact",()=>{assert.equal(isTotem("minecraft:totem_of_undying"),true);assert.equal(isTotem("minecraft:stick"),false);});
test("enchantment level bounds",()=>{assert.equal(getEnchantLevel("255"),255);assert.equal(getEnchantLevel("0"),null);assert.equal(getEnchantLevel("256"),null);});
test("totem lore is generated",()=>{assert.equal(totemLore({armor:3,toughness:4,regeneration:10,health:2,speed:12}).length,6);});