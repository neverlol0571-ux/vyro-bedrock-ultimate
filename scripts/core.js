export const TOTEM_DEFAULTS=Object.freeze({armor:3,toughness:4,regeneration:10,health:2,speed:12,jump:0,knockback:0,fallResistance:0,fireResistance:0});
export const TOTEM_FIELDS=Object.freeze([["armor","Защита"],["toughness","Твёрдость брони"],["regeneration","Регенерация"],["health","Доп. здоровье"],["speed","Скорость"],["jump","Прыгучесть"],["knockback","Сопротивление отбрасыванию"],["fallResistance","Защита от падения"],["fireResistance","Защита от огня"]]);
export function parseMagnitude(value){const n=Number.parseInt(String(value),10);return Number.isFinite(n)?Math.max(-30,Math.min(30,n)):0;}
export function sanitizeTotemConfig(input={}){const out={};for(const [key] of TOTEM_FIELDS)out[key]=parseMagnitude(input[key]??TOTEM_DEFAULTS[key]??0);return out;}
export function serializeTotemConfig(input){return JSON.stringify(sanitizeTotemConfig(input));}
export function deserializeTotemConfig(value){if(typeof value!=="string"||!value)return {...TOTEM_DEFAULTS};try{return sanitizeTotemConfig(JSON.parse(value));}catch{return {...TOTEM_DEFAULTS};}}
export function isTotem(id){return id==="minecraft:totem_of_undying";}
export function getEnchantLevel(value,max=255){const n=Number.parseInt(String(value),10);return Number.isInteger(n)&&n>=1&&n<=max?n:null;}
export function totemLore(config){return ["§5VYRO · Настроенный тотем",...TOTEM_FIELDS.slice(0,5).map(([key,label])=>`§7${label}: §f${config[key]}`)];}
