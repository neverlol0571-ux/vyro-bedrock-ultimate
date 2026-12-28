# Implementation status
## Foundation
- Operator-only namespaced command registration and menu routing.
- Native enchantment UI with engine rejection reporting.
- Per-player totem configuration persisted in dynamic properties.
- Off-hand totem detection and periodic refresh of supported vanilla effects.
- CI syntax checks, utility tests and one .mcaddon package output.
## Not complete
- Exact unnamespaced /menu2, /mune1, /mune3: Bedrock custom commands require namespace; actual commands are /vyro:menu2, /vyro:mune1, /vyro:mune3.
- Custom villager offers, inventory drag/drop trade slots, standard trading UI replacement, unlimited offer execution and full offer persistence. Current UI only marks a nearby villager.
- Native enchantment level 255 and incompatible enchantment combinations; Minecraft can reject levels and combos.
- True attributes for knockback resistance and attack speed (saved only). Damage, armor/toughness and negative values are currently effect approximations, not faithful attribute modifiers.
- Per-item totem data (configuration is currently player-scoped).
- In-game testing on Bedrock clients and cross-platform validation.
## Target
Bedrock 1.26.0+, @minecraft/server 2.5.0, @minecraft/server-ui 2.1.0. CI does not replace actual game testing.