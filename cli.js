#!/usr/bin/env node
// Pokémon Damage Formula CLI
// Usage: node cli.js --bp <n> --atk <n> --def <n> [options]

function calcBase(bp, atk, def) {
  return Math.floor(Math.floor(Math.floor(22 * bp * atk / def) / 50) + 2);
}

function applyMod(dmg, mod) {
  return Math.floor(dmg * mod);
}

const args = process.argv.slice(2);

function getArg(flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 ? args[idx + 1] : null;
}

function hasFlag(flag) {
  return args.includes(flag);
}

if (!hasFlag("--bp") || !hasFlag("--atk") || !hasFlag("--def")) {
  console.log(`
Pokémon Damage Formula Calculator (Level 50)

Formula: floor( floor( floor(22 × BP × Atk / Def) / 50 ) + 2 ) × modifiers

Usage:
  node cli.js --bp <n> --atk <n> --def <n> [options]

Modifier flags:
  --spread          Apply ×0.75 spread move penalty (doubles)
  --sun             Apply ×1.5 Sun weather boost (Fire) or ×0.5 (Water)
  --rain            Apply ×1.5 Rain weather boost (Water) or ×0.5 (Fire)
  --stab            Apply ×1.5 STAB
  --tera-stab       Apply ×2.0 Tera STAB (original type with Tera)
  --super-effective Apply ×2.0 type effectiveness
  --not-effective   Apply ×0.5 type effectiveness
  --life-orb        Apply ×1.3 Life Orb
  --choice          Apply ×1.5 Choice Band / Choice Specs
  --helping-hand    Apply ×1.5 Helping Hand
  --burn            Apply ×0.5 burn (physical only)
  --crit            Apply ×1.5 critical hit
  --rolls           Show all 16 damage rolls (85–100)

Examples:
  node cli.js --bp 100 --atk 260 --def 130 --stab --super-effective --life-orb
  node cli.js --bp 80 --atk 180 --def 95 --spread --rolls
`);
  process.exit(0);
}

const bp  = parseInt(getArg("--bp"));
const atk = parseInt(getArg("--atk"));
const def = parseInt(getArg("--def"));

const base = calcBase(bp, atk, def);
console.log(`\nBase Damage: floor(floor(floor(22 × ${bp} × ${atk} / ${def}) / 50) + 2) = ${base}`);

let mods = [];
if (hasFlag("--spread"))          mods.push({ name: "Spread ×0.75",          val: 0.75 });
if (hasFlag("--sun"))             mods.push({ name: "Sun ×1.5",               val: 1.5  });
if (hasFlag("--rain"))            mods.push({ name: "Rain ×1.5",              val: 1.5  });
if (hasFlag("--crit"))            mods.push({ name: "Critical Hit ×1.5",      val: 1.5  });
if (hasFlag("--stab"))            mods.push({ name: "STAB ×1.5",              val: 1.5  });
if (hasFlag("--tera-stab"))       mods.push({ name: "Tera STAB ×2.0",         val: 2.0  });
if (hasFlag("--super-effective")) mods.push({ name: "Super-Effective ×2.0",   val: 2.0  });
if (hasFlag("--not-effective"))   mods.push({ name: "Not Very Effective ×0.5",val: 0.5  });
if (hasFlag("--burn"))            mods.push({ name: "Burn ×0.5",              val: 0.5  });
if (hasFlag("--life-orb"))        mods.push({ name: "Life Orb ×1.3",          val: 1.3  });
if (hasFlag("--choice"))          mods.push({ name: "Choice Item ×1.5",       val: 1.5  });
if (hasFlag("--helping-hand"))    mods.push({ name: "Helping Hand ×1.5",      val: 1.5  });

const combinedMult = mods.reduce((acc, m) => acc * m.val, 1);

if (mods.length > 0) {
  console.log("\nModifiers:");
  mods.forEach(m => console.log(`  ${m.name}`));
  console.log(`  Combined multiplier: ×${combinedMult.toFixed(4)}`);
}

if (hasFlag("--rolls")) {
  console.log("\nAll 16 Damage Rolls:");
  console.log("Roll | Mult  | Damage");
  console.log("-----|-------|-------");
  for (let roll = 85; roll <= 100; roll++) {
    let dmg = base;
    mods.forEach(m => { dmg = applyMod(dmg, m.val); });
    dmg = applyMod(dmg, roll / 100);
    const marker = roll === 85 ? " ← min" : roll === 100 ? " ← max" : "";
    console.log(` ${roll}  | ×0.${roll} | ${dmg}${marker}`);
  }
} else {
  // Show min/max
  let minDmg = base, maxDmg = base;
  mods.forEach(m => { minDmg = applyMod(minDmg, m.val); maxDmg = applyMod(maxDmg, m.val); });
  minDmg = applyMod(minDmg, 0.85);
  maxDmg = applyMod(maxDmg, 1.00);
  console.log(`\nDamage Range: ${minDmg} – ${maxDmg}`);
}

console.log();
