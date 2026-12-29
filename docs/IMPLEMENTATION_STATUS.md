# Implementation status · 0.1.25
## Implemented foundation
- Operator-only namespaced command registration and menu routing.
- Defensive and utility enchantment UI; choices are filtered using the item's enchantment component. Minecraft still enforces actual level bounds and compatibility.
- Totem settings are stored as an ItemStack dynamic property on the Totem of Undying; settings travel with that item.
- Off-hand totem detection; movement and supported status effects refresh while equipped.
- Custom villager registry: an operator can mark a nearby vanilla villager and create/delete offers using resource items present in the operator inventory.
- Trader registration now saves the villager's previous name tag. The management menu can unregister a trader, restore that name tag, and clear its VYRO offer and marker properties.
- Offer data is stored on the villager in dynamic properties and survives normal world saves. Editor writes are transactional: the previous serialized offer data is captured, the new value is verified, and failed writes attempt a verified rollback. Offers have no use counter, cooldown, or stock depletion; each trade validates payment, consumes it, and gives the configured item.
- Trade payment uses a precomputed multi-slot removal plan and a cloned inventory snapshot. If delivery fails or returns an overflow remainder, the code attempts to restore the full inventory snapshot before reporting a cancelled trade.
- Both the operator editor and player trade menu paginate, so long offer lists can be browsed and managed.
- Players open a marked trader with two crouching interactions within one second. The one-second window is measured in 10-tick scheduler intervals, and expired player-villager interaction entries are periodically removed to keep the cache bounded.
- CI syntax checks and unit tests; the build creates a `.mcpack` behavior pack with `manifest.json` at its root, then wraps that `.mcpack` inside the distributable `.mcaddon`. The build verifies both ZIP layers and the inner file list.
## Trade system limitations
- The editor uses inventory-slot dropdowns, not true drag-and-drop trade slots. The standard vanilla trading screen is not replaced; the custom VYRO form is used.
- To avoid enabling trade in combat equipment, the current trade item catalog is limited to building, farming, food and basic resource items. It does not accept weapons, armor or tools.
- Item metadata/enchantments are not copied in offers; only the listed item type and stack quantity are stored.
- Vanilla villager behavior may still compete with the scripted interaction. This requires in-game runtime validation.
- Dynamic-property storage is finite; no unlimited capacity guarantee is made.
## Other known limits
- Exact unnamespaced /menu2, /mune1, /mune3: actual commands are /vyro:menu2, /vyro:mune1, /vyro:mune3.
- Native enchantment level 255 for all enchantments is not guaranteed; engine limits and compatibility apply.
- True native attribute modifiers for armor, toughness and knockback resistance are incomplete; armor/toughness are still approximated with Resistance. The knockback setting is stored and shown in lore but is not yet applied. Positive speed is adjusted through the movement component; negative speed uses Slowness without also forcing movement speed toward zero.
- Runtime testing on Bedrock clients and cross-platform validation remain necessary.
## Compatibility
Bedrock 1.26.70+, @minecraft/server 2.12.0, @minecraft/server-ui 2.4.0. CI does not replace actual game testing.

## 0.1.7 interaction reliability
- Corrected the repeated-interaction window: the scheduler increments its counter once per 10 game ticks, so the accepted difference is now at most two scheduler intervals (20 game ticks / approximately one second), not twenty intervals.
- Stale interaction-cache entries are removed during the scheduled tick, preventing one-off interactions from accumulating indefinitely.
- Added pure unit coverage for valid, expired, reversed and zero-length tick windows.


## 0.1.7 trade transaction hardening
- Before charging the player, the script verifies that the villager entity is still valid, remains registered, and still contains the exact selected offer. Stale forms cannot execute removed or changed offers.
- Reward delivery no longer drops overflow into the world. The inventory is snapshotted before payment removal. The complete reward must fit; otherwise the operation aborts and attempts to restore the snapshot.
- Rollback failures are reported distinctly instead of being silently presented as a successful restoration. This reduces item-loss/duplication risk, but engine/runtime failures still require in-game testing.


## 0.1.8 input validation
- Totem numeric settings now accept only whole numeric values; malformed suffixes and decimal values no longer silently truncate into a different setting. Valid values are still clamped to the supported −30…+30 range.
- Enchantment levels now require a whole numeric value in the accepted range. Inputs such as `10abc` and `1.5` are rejected instead of being parsed as 10 and 1.
- Added regression tests for malformed, decimal, whitespace-padded and valid numeric inputs.


## 0.1.9 asynchronous UI and held-item safety
- Revalidate player and VYRO trader entities after asynchronous form display before mutating trader data or completing a trade.
- Trader management and trade menus now close safely if the villager is removed or unregistered while a form is open.
- Totem and enchantment forms capture the selected inventory slot and an item-state signature; changes to the held item/slot while a form is open cancel the operation instead of writing to a stale slot reference.
- These guards reduce stale-form and accidental-overwrite risks. Bedrock runtime behavior still requires in-game testing.


## 0.1.10 movement modifier safety
- Extracted the positive totem movement calculation into a pure helper with finite-number validation and strict component-bound clamping.
- The runtime now validates the saved baseline, safely handles missing/throwing movement components, and only clears the saved baseline after a successful restoration.
- Added unit tests for normal scaling, upper/lower component limits, malformed values and invalid bounds.

## 0.1.11 validation hardening
- Corrected movement calculation tests to compare floating-point results with a small tolerance instead of requiring binary floating-point equality.
- Totem config sanitization now treats null, arrays and primitive JSON values as invalid shapes and safely falls back to defaults; regression cases cover these inputs.
- A player who rejoins without the totem is restored on the next active tick when the movement component is available. Bedrock runtime validation remains required.

## 0.1.12 movement and package consistency
- Movement baseline persistence is now guarded: if saving the original movement value fails, the bonus is not applied; if restoring movement fails, the saved baseline is retained for retry.
- Unexpected movement-component and dynamic-property exceptions are contained so they do not abort the player's remaining tick processing.
- Corrected all manifest module versions to match the header and package version (0.1.12).


## 0.1.13 trade transaction hardening
- Inventory snapshot creation is now inside a pre-mutation guard. If reading or cloning any slot fails, the trade stops before charging the player.
- Payment removal uses the already computed slot plan and verifies each slot immediately after mutation; any partial operation enters rollback.
- Rollback writes fresh clones of the saved stacks and then reads every slot back to verify restoration, rather than treating successful setItem calls alone as proof.
- Reward insertion errors and overflow still trigger rollback. If the restored inventory cannot be verified, the player receives an explicit critical warning to inspect their inventory.
- This is best-effort transactional protection within Bedrock's inventory API; it is not a guarantee against engine-level failures or server interruption.


## 0.1.14 totem stat semantics
- Totem fields now use explicit per-stat ranges: speed supports -30..30; other effect stats accept 0..30 so unsupported negative inputs cannot silently appear to work.
- Runtime potion-effect selection is centralized in the pure, unit-tested `getTotemEffectPlan` helper.
- Armor and toughness remain a combined Resistance approximation, using the higher configured value; they are not independent native armor attributes.
- Knockback resistance is explicitly labeled as stored-only because the stable player Script API does not expose a supported setter for that entity component. The UI now discloses this limitation.
- Totem editor descriptions and lore labels identify the corresponding effects; stale previous lore labels are removed during updates.
- Bedrock in-game validation remains outstanding.


## 0.1.15 release metadata consistency
- Updated the in-game information panel, package version, manifest header and both module versions to 0.1.15.
- Corrected trade-system documentation to describe the actual rollback behavior: the implementation restores the pre-trade inventory snapshot; it does not separately remove a spawned remainder entity.
- This is a metadata/documentation consistency pass. It does not replace Bedrock runtime validation.


## 0.1.16 package audit
- Corrected the header, data module and script module manifest versions to 0.1.16; all three must remain in sync with package.json.
- Updated README target versions to match min_engine_version 1.26.70 and the pinned Script API dependencies 2.12.0 / UI API 2.4.0.
- Static audit found that 0.1.15 had stale module version fields despite a successful CI build; this is corrected in this pass.


## 0.1.17 editor consistency and stale inventory protection
- Synchronized the package version, manifest header and both manifest module versions, and the in-game information panel to 0.1.17.
- The trader offer editor now captures a full item-state stamp for each eligible inventory slot before opening the asynchronous form. On submission it compares the current slot contents against the captured stamp, including item type, stack amount, custom name, lore and VYRO totem configuration. A changed stack is rejected even when its item type remains the same.
- This prevents saving an offer against a slot whose stack was modified while the operator form was open. It does not lock inventory slots while the form is displayed; it safely detects changes at submission time.
- README feature status was aligned with the actual implemented trader and totem foundation.


## 0.1.18 fail-closed item-state validation
- Item-state serialization now returns an unavailable marker when an item cannot be inspected; it no longer converts inspection failures into an ordinary empty string that could compare equal to another failed inspection.
- Held-item UI actions, trader-offer editor submissions and inventory rollback verification now require valid, matching item-state stamps. If either the captured or current stamp cannot be read, the operation is rejected or restoration is reported as unverified.
- Added pure tests for valid, mismatched and unavailable item stamps.


## 0.1.19 item signature and enchantment eligibility
- Item-state signatures now include the current enchantment list (type and level) and durability damage, in addition to type, stack amount, custom name, lore and VYRO totem configuration. If reading any part fails, signature capture returns unavailable and the existing fail-closed checks reject the operation.
- Corrected the in-game information panel to display 0.1.19.
- Removed curses and Thorns from the utility enchantment catalog. The menu now shows only enchantments that the held item actually accepts; it no longer falls back to a misleading generic list when no compatible enchantments are found.
- Items without the enchantment component or without a compatible VYRO enchantment now receive a clear message without opening an unusable form.
- The item signature uses the stable ItemEnchantableComponent getEnchantments API; Bedrock runtime validation remains outstanding.


## 0.1.20 expanded item-state verification
- Item-state signatures now also include every item dynamic property, adventure-mode can-destroy/can-place-on restrictions, item tags, keep-on-death and lock mode, alongside enchantments, durability, lore, custom name, amount and type.
- These fields are read through documented stable ItemStack APIs. Any failed read still invalidates the signature and blocks stale-form writes or marks rollback verification as unconfirmed.
- Corrected the enchantment form description so it no longer claims a generic fallback list is shown.
- Runtime verification in Bedrock remains outstanding.


## 0.1.21 totem lore capacity guard
- Totem configuration now composes existing custom lore with VYRO's current lore before changing the item.
- Existing VYRO and legacy VYRO lore lines are replaced, while unrelated custom lore is preserved.
- If the combined lore would exceed Bedrock's documented 20-line / 50-character-per-line limits, the edit is rejected before the totem is changed. This avoids a failed lore write after configuration work has begun.
- Added regression tests for custom-lore preservation, legacy-line replacement, and both documented limits.
- Runtime verification in Bedrock remains outstanding.


## 0.1.23 transactional trader unregister
- Unregister now captures the villager's original name and all three VYRO dynamic properties before modifying anything.
- Offer data and the saved original-name property are cleared first; the restored name is written next; the trader marker is cleared last as the commit step.
- Every successful write is verified. If any write or verification fails, the code attempts to restore the complete captured state and verifies the rollback.
- The operator receives distinct messages for successful unregister, confirmed rollback, and an unconfirmed rollback.
- Added tests for successful unregister, injected failures at each write stage, full rollback verification, and invalid input.
- Runtime verification in Bedrock remains outstanding.



## 0.1.23 transactional trader registration
- Registration now uses a transaction that captures the prior name and all VYRO properties before writing.
- For a new trader, the original name is saved first, the marker is written and verified, and the VYRO display name is written and verified.
- Re-registering an existing trader preserves the previously saved original name and all existing offers.
- Any write or verification failure triggers restoration of the complete prior name/property state, with rollback verification.
- Added tests for successful registration, re-registration preservation, injected failures at each write stage, and invalid input.
- Runtime verification in Bedrock remains outstanding.


## 0.1.25 package format correction
- Corrected the distributable structure: the behavior pack is first packaged as a `.mcpack` with `manifest.json` and scripts at the pack root, then included as a nested `.mcpack` inside the outer `.mcaddon` archive.
- Build-time checks now open both ZIP layers, verify their expected contents, and run CRC integrity checks. A successful CI build still does not replace import testing in Minecraft Bedrock.
