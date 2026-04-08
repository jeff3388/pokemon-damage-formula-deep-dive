# Pokémon Damage Formula Deep Dive — VGC Level 50 Damage Calculation Explained

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Last Commit](https://img.shields.io/github/last-commit/twjojo/pokemon-damage-formula-deep-dive)

A complete, step-by-step breakdown of the **Pokémon damage formula** as it applies to VGC Level 50 play. Covers every modifier in order — from base stats to the final roll — with worked examples for competitive scenarios.

---

## Contents

- [The Damage Formula](#the-damage-formula)
- [Step-by-Step Breakdown](#step-by-step-breakdown)
- [Modifier Order](#modifier-order)
- [VGC-Specific Modifiers](#vgc-specific-modifiers)
- [Worked Examples](#worked-examples)
- [Edge Cases](#edge-cases)
- [Damage Roll Ranges](#damage-roll-ranges)
- [Tools](#tools)

---

## The Damage Formula

The core formula for a single damage calculation in Generation 9:

```
BaseDamage = floor( floor( floor(22 × BP × Atk / Def) / 50 ) + 2 )
```

Then apply modifiers in order:

```
Final Damage = BaseDamage × Targets × Weather × Crit × Random × STAB × Type × Burn × Other
```

Where `Random` is a multiplier randomly selected from the range **85–100**, divided by 100 (the "damage roll").

---

## Step-by-Step Breakdown

### Step 1: Calculate Base Damage

```
BaseDamage = floor( floor( floor(22 × BP × Atk / Def) / 50 ) + 2 )
```

**Variables:**
- `22` = always 22 at Level 50 (derived from `floor((2 × Level / 100) + 2)`)
- `BP` = Base Power of the move
- `Atk` = Attacker's effective Attack or Special Attack stat
- `Def` = Defender's effective Defense or Special Defense stat

**Important:** Use the **effective** stat, not the base stat. Effective stat includes:
- Stat stage modifiers (from moves like Swords Dance, Intimidate)
- Held item boosts (Choice Band, Choice Specs, Life Orb do NOT boost here — they're applied later)
- Ability boosts (Quark Drive, Protosynthesis boost happens here for affected stat)

### Step 2: Apply Modifiers in Order

Each modifier is applied by multiplication, with floor operations between each step.

---

## Modifier Order

| Step | Modifier | Formula | Notes |
|------|----------|---------|-------|
| 1 | **Targets** | ×0.75 | Spread moves hitting 2 opponents in doubles |
| 2 | **Weather** | ×1.5 or ×0.5 | Matching weather boosts/weakens |
| 3 | **Critical Hit** | ×1.5 | Ignores negative stat stages on attacker, positive on defender |
| 4 | **Random Roll** | ×(85–100)/100 | Applied once per hit |
| 5 | **STAB** | ×1.5 (or ×2.0 Tera) | Same type as attacker |
| 6 | **Type Effectiveness** | ×0.5 / ×1 / ×2 / ×4 | Stacked for dual types |
| 7 | **Burn** | ×0.5 | Burn halves physical attack damage (not special) |
| 8 | **Other** | Varies | Life Orb, Choice Band, Assault Vest (defensive), Helping Hand |

### Held Item Modifiers (in "Other")

| Item | Modifier | Notes |
|------|----------|-------|
| Life Orb | ×1.3 | Rounds up; costs 1/10 HP per use |
| Choice Band / Choice Specs | ×1.5 | Locks into one move |
| Booster Energy + Quark Drive | ×1.3 (highest stat) | Paradox ability, field conditions |
| Muscle Band / Wise Glasses | ×1.1 | Physical / Special respectively |
| Helping Hand | ×1.5 | Partner's move on same turn |

---

## VGC-Specific Modifiers

### Spread Move Penalty (Doubles Only)

Moves that hit **both opponents** deal **75% damage** to each target:

```
Spread damage = floor(BaseDamage × 0.75)
```

**Affected moves:** Earthquake, Rock Slide, Heat Wave, Blizzard, Discharge, Astral Barrage, Origin Pulse, Precipice Blades, Dazzling Gleam, Hyper Voice, etc.

**Not affected:** Moves targeting a single opponent or only allies.

### Trick Room — Speed, Not Damage

Trick Room reverses speed order but does not affect damage. Mentioned here because Trick Room teams often use slow, high-powered Pokémon — which affects how you evaluate damage benchmarks.

### Tera STAB

With Terastallization:
- If Tera type matches original type → **×2.0 STAB** (instead of ×1.5)
- If Tera type is a new type → **×1.5 STAB** for the Tera type, lose STAB for original types

---

## Worked Examples

### Example 1: Koraidon — Collision Course vs Incineroar

**Setup:**
- Koraidon: 252+ Atk (Adamant), Life Orb, Protosynthesis (+30% Atk)
- Incineroar: 252 HP / 4 Def (standard defensive spread)
- Move: Collision Course (100 BP Fighting, +boosted vs super-effective)

**Koraidon Atk:** 188 base + Adamant + 252 EVs = 200 at Lv50 × 1.3 (Protosynthesis) = 260

**Incineroar Def:** 95 base, 0 EVs Def = 120 at Lv50 (standard Careful spread ~130)

**Base Damage:**
```
floor( floor( floor(22 × 100 × 260 / 130) / 50 ) + 2 )
= floor( floor( floor(440000 / 130) / 50 ) + 2 )
= floor( floor( 3384 / 50 ) + 2 )
= floor( 67 + 2 ) = 69
```

**Apply modifiers:**
```
69 × 1.0 (single target)
  × 1.5 (Sun weather)
  × 1.0 (no crit)
  × 0.85–1.00 (roll)
  × 1.5 (STAB)
  × 2.0 (super-effective: Fighting → Dark type)
  × 1.0 (not burned)
  × 1.3 (Life Orb)
```

**Damage range:**
```
Min: floor(69 × 1.5 × 0.85 × 1.5 × 2.0 × 1.3) = floor(342.6) ≈ 342
Max: floor(69 × 1.5 × 1.00 × 1.5 × 2.0 × 1.3) = floor(403.0) ≈ 403
```

Incineroar's HP at max defensive spread ≈ 197 HP → **OHKO guaranteed** (min roll is 342 > 197).

---

### Example 2: Kyogre — Origin Pulse (Spread) vs Incineroar

**Setup:**
- Kyogre: 252+ SpA (Modest), Choice Specs
- Incineroar: 252 HP / 68 SpD spread
- Move: Origin Pulse (110 BP, spread move)

**Base Damage:** (approximate)
```
floor( floor( floor(22 × 110 × 268 / 80) / 50 ) + 2 ) ≈ 162
```

**Modifiers:**
```
162 × 0.75 (spread)
   × 1.5 (Rain — Water move)
   × 1.5 (STAB)
   × 0.5 (Fire-type resists Water? No — Incineroar: Fire, Dark → Water is neutral)
   × 1.5 (Choice Specs)
```

**Result:** ~205–241 damage vs Incineroar's ~191 HP → **OHKO in Rain**.

---

### Example 3: Iron Hands — Discharge (Spread) vs Flutter Mane

**Setup:**
- Iron Hands: 0 SpA (Brave), Electric Terrain active (Quark Drive +30% highest stat)
- Flutter Mane: 0 SpD EVs (glass cannon set)
- Move: Discharge (80 BP Electric, spread)

Note: Iron Hands has 0 SpA investment — Discharge is primarily used to hit both opponents simultaneously, not for damage.

---

## Edge Cases

### 1. Stat Stage Interactions with Critical Hits

Critical hits **ignore:**
- Negative Attack/Special Attack stages on the attacker
- Positive Defense/Special Defense stages on the defender

Critical hits **do NOT ignore:**
- Positive Attack stages on attacker
- Negative Defense stages on defender
- Abilities (Fur Coat, Thick Fat)
- Held items (Assault Vest, Eviolite)

### 2. Intimidate + Burn Stacking

If Incineroar uses Intimidate AND the target is burned:
- Intimidate: −1 Atk stage → ×0.67 effective multiplier
- Burn: ×0.5 to physical damage

Both apply. A burned, Intimidated attacker deals approximately **33%** of their pre-modified damage.

### 3. Assault Vest (Defensive "Other" Modifier)

Assault Vest multiplies the defender's Special Defense by **×1.5** — this appears as a defender-side multiplier in the formula, reducing incoming Special damage by approximately 33%.

```
Effective SpD with AV = floor(SpD × 1.5)
```

### 4. Helping Hand + Spread Moves

Helping Hand (+50%) and the Spread penalty (×0.75) both apply:

```
Effective multiplier = 1.5 × 0.75 = 1.125
```

A Helping Handed spread move deals **12.5% more** than an unboosted spread move — not the full 50% boost.

### 5. Screens (Reflect / Light Screen)

Screens divide the damage by 2 after the Other modifier step:

```
With screens: floor(damage / 2)
```

Aurora Veil applies to both physical and special.

### 6. Tera STAB Overwrite

If Koraidon (Fire/Fighting) Teras to Dragon:
- Loses STAB on Fire and Fighting moves
- Gains ×1.5 STAB on Dragon moves (new type, not original)
- If Tera type were Fighting (original type): ×2.0 STAB on Fighting moves

---

## Damage Roll Ranges

The random roll (85–100) produces 16 possible damage values. In competitive VGC, the most important are:

| Roll | Multiplier | Notes |
|------|-----------|-------|
| 85 | ×0.85 | Minimum roll — "bad luck" |
| 87 | ×0.87 | Worst meaningful for OHKO checks |
| 100 | ×1.00 | Maximum roll |

**Standard benchmark:** "Does X OHKO Y?" means min roll guarantees the KO.

```
Min roll = floor(BaseDamage × [all modifiers] × 0.85)
Max roll = floor(BaseDamage × [all modifiers] × 1.00)
```

---

## Tools

- [VGC damage calculator — pokestats.cc](https://pokestats.cc/pokedex/damage-calculator) — Level 50 damage calculator showing all 16 rolls with OHKO/2HKO indicators, spread move modifier included
- [Smogon Damage Calc](https://calc.pokemonshowdown.com) — Reference implementation supporting all Gen 9 mechanics
- [@pkmn/calc](https://github.com/pkmn/dmg) — TypeScript library implementing the full damage formula programmatically

---

## Quick Reference: Formula in Code

```javascript
function calcDamage(level, bp, atk, def) {
  return Math.floor(Math.floor(Math.floor(22 * bp * atk / def) / 50) + 2);
}

function applyModifiers(base, modifiers) {
  return modifiers.reduce((dmg, mod) => Math.floor(dmg * mod), base);
}

// Example: Koraidon Collision Course in sun vs Incineroar
const base = calcDamage(50, 100, 260, 130);  // BP, Atk, Def
const modifiers = [
  1.5,  // Sun
  1.0,  // No crit
  0.92, // Average roll (92/100)
  1.5,  // STAB
  2.0,  // Super-effective
  1.3,  // Life Orb
];
const damage = applyModifiers(base, modifiers);
console.log(`Damage: ${damage}`);  // ~370
```

---

## CLI

```bash
git clone https://github.com/twjojo/pokemon-damage-formula-deep-dive
cd pokemon-damage-formula-deep-dive

# Calculate damage for a scenario
node cli.js --bp 100 --atk 260 --def 130

# Apply modifiers
node cli.js --bp 100 --atk 260 --def 130 --stab --super-effective --life-orb

# Show all 16 damage rolls
node cli.js --bp 100 --atk 260 --def 130 --rolls
```

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to add examples, fix formula edge cases, or add generation-specific notes.

---

## License

MIT License.
