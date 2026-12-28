# Implementation status · 0.1.2
## Implemented foundation
- Operator-only namespaced command registration and menu routing.
- Defensive and utility enchantment UI; choices are filtered using the item's enchantment component. Minecraft still enforces actual level bounds and compatibility.
- Totem settings are stored as an ItemStack dynamic property on the non-stackable Totem of Undying, so settings travel with that item between inventories and players. A short lore summary is added.
- Off-hand totem detection reads the settings from that exact item.
- Supported status effects are refreshed every 10 ticks; movement speed is adjusted using the movement component and restored when the totem leaves the off-hand.
- CI syntax checks, utility tests and one .mcaddon package output.
## Not complete / known limits
- Exact unnamespaced /menu2, /mune1, /mune3: Bedrock custom commands require namespace; actual commands are /vyro:menu2, /vyro:mune1, /vyro:mune3.
- Custom villager offers, inventory drag/drop trade slots, standard trading UI replacement, unlimited offer execution and full offer persistence. Current UI only marks a nearby villager.
- Native enchantment level 255 for all enchantments; the engine can reject levels above each enchantment's supported maximum and incompatible combinations.
- True native attribute modifiers for armor, toughness and knockback resistance. Armor/toughness are currently approximated with Resistance; knockback is stored but not applied. Negative speed is mapped to Slowness; other negative stats are saved but not yet mapped to exact native attributes.
- Per-item totem configuration is implemented for non-stackable Totems of Undying; runtime validation on Bedrock clients is still required.
## Compatibility
Bedrock 1.26.70+, @minecraft/server 2.12.0, @minecraft/server-ui 2.4.0. CI does not replace actual game testing.