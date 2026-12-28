# Implementation status · 0.1.1
## Foundation
- Operator-only namespaced command registration and menu routing.
- Defensive and utility enchantment UI; Minecraft itself enforces enchantment compatibility and maximum levels.
- Per-player totem configuration persisted in dynamic properties.
- Off-hand totem detection and refresh of supported defensive/utility effects.
- CI syntax checks, utility tests and one .mcaddon package output.
## Not complete
- Exact unnamespaced /menu2, /mune1, /mune3: Bedrock custom commands require namespace; actual commands are /vyro:menu2, /vyro:mune1, /vyro:mune3.
- Custom villager offers, inventory drag/drop trade slots, standard trading UI replacement, unlimited offer execution and full offer persistence. Current UI only marks a nearby villager.
- Native enchantment level 255 for all enchantments; the engine can reject levels above each enchantment's supported maximum and incompatible combinations.
- True native attribute modifiers for all requested totem stats. Current supported effects are approximations; knockback resistance is stored but not applied. Totem configuration is player-scoped, not item-bound.
- Runtime testing on Bedrock clients and cross-platform validation.
## Compatibility
Bedrock 1.26.70+, @minecraft/server 2.12.0, @minecraft/server-ui 2.4.0. CI does not replace actual game testing.