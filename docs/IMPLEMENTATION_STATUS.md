# Implementation status

This document distinguishes implemented code from planned or API-limited features.

## Implemented in source (0.1.0 foundation)
- Namespaced operator-level commands: `/vyro:menu2`, `/vyro:mune1`, `/vyro:mune3`.
- Operator-only menu routing.
- Persistent per-player totem configuration in world dynamic properties.
- Off-hand totem detection and periodic refresh of supported vanilla status effects.
- Enchantment selection UI for a broad list of known enchantments; application uses the native Enchantable component and reports engine rejections.
- Unit tests for configuration bounds and validation.
- GitHub Actions syntax/test/package workflow producing one final `.mcaddon`.

## Incomplete / not claimed as working
- The exact unnamespaced commands `/menu2`, `/mune1`, `/mune3`: current custom command registration requires a namespace, so the actual commands use the `vyro:` namespace.
- Custom villager offer creation, inventory drag-and-drop trade slots, standard vanilla trading-screen replacement, unlimited offer execution and full villager persistence.
- Native enchantment level 255 and normally incompatible enchantment combinations. The native engine may reject values above the enchantment's maximum or incompatible enchantments; this build reports the actual result rather than pretending success.
- Totem attributes without a faithful potion-effect equivalent: knockback resistance and attack speed are saved but not applied. Armor/toughness and damage are currently approximated by vanilla effects, not true attribute modifiers. Negative magnitudes currently use Weakness as a generic debuff and are not stat-specific.
- Item-bound totem configuration. The current configuration is player-scoped.
- In-game testing on Bedrock 1.26+ devices and cross-platform validation.

## Compatibility notes
The pack targets Bedrock 1.26.0+ and Script API modules `@minecraft/server` 2.5.0 and `@minecraft/server-ui` 2.1.0. A pack that imports newer stable APIs may require a newer game release. CI verifies JavaScript syntax, pure utility tests and archive creation; it does not replace launching the pack in Minecraft.
