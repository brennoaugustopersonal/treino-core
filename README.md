# treino-core

Calculadoras de treino em TypeScript, **zero dependências de runtime**.
Zero-dependency TypeScript training calculators.

- 1RM estimado: **Epley**, **Brzycki** e **Lombardi**
- `%1RM → carga` e `carga → %1RM`, com arredondamento para a anilha disponível
- Volume semanal (`séries × reps × carga`), total e **por grupo muscular**
- Tonelagem da sessão/semana
- Progressão por **RIR/RPE** e **progressão dupla** (faixa de reps)
- IMC (BMI) com categorias da OMS — triagem, não diagnóstico
- Aliases em português: `estimar1RM`, `cargaPorPercentual1RM`, `tonelagem`,
  `volumeSemanal`, `sugerirProximaCarga`, `imc`

> **Aviso / Disclaimer:** as fórmulas de 1RM são estimativas, mais confiáveis
> em séries de ~1–10 reps perto da falha. Progressão sugerida é heurística,
> não prescrição. BMI/IMC não distingue massa muscular de gordura.
> 1RM formulas are estimates; suggested progression is a heuristic, not a
> prescription.

## Instalação / Install

```bash
npm install treino-core
```

Requer Node ≥ 22.18 (para rodar os testes/exemplos direto do TypeScript).
Requires Node ≥ 22.18 to run tests/examples straight from the TS sources.

## Uso / Usage

```ts
import {
  estimate1RM,
  estimateAll1RM,
  loadFromPercent1RM,
  weeklyVolume,
  suggestNextLoad,
  doubleProgression,
  imc,
} from "treino-core";

// 1RM: 100 kg × 10 reps
estimate1RM(100, 10);             // 133.33 (Epley, padrão/default)
estimate1RM(100, 10, "brzycki");  // 133.33
estimate1RM(100, 10, "lombardi"); // 125.89
estimateAll1RM(100, 10);          // { epley, brzycki, lombardi, average }

// %1RM → carga (percentual em 0–100, não fração)
loadFromPercent1RM(140, 75);      // 105

// Volume semanal por grupo muscular
weeklyVolume([
  { exercise: "supino", muscleGroup: "peito", sets: 4, reps: 10, loadKg: 60 },
  { exercise: "agachamento", muscleGroup: "pernas", sets: 4, reps: 6, loadKg: 100 },
]);
// {
//   totalVolumeLoadKg: 4800,
//   totalSets: 8,
//   volumeByMuscleGroupKg: { peito: 2400, pernas: 2400 },
//   setsByMuscleGroup: { peito: 4, pernas: 4 },
// }

// Progressão por RIR (aceita `rpe` no lugar de `rir`)
suggestNextLoad({ currentLoadKg: 100, performedReps: 8, targetReps: 8, rir: 4 });
// { suggestedLoadKg: 105, adjustmentPercent: 5, reason: "..." }

// Progressão dupla: bateu o teto da faixa em todas as séries → sobe a carga
doubleProgression({ currentLoadKg: 60, repsPerSet: [12, 12, 12], minReps: 8, maxReps: 12 });
// { suggestedLoadKg: 62.5, targetRepsPerSet: 8, action: "increase-load", reason: "..." }

// IMC
imc(80, 1.8); // 24.69
```

Exemplo executável / Runnable example: `npm run example`
([`examples/basic.ts`](examples/basic.ts)).

## API

| Função / Function | Descrição / Description |
|---|---|
| `estimate1RM(loadKg, reps, formula?)` | 1RM estimado (`"epley"` \| `"brzycki"` \| `"lombardi"`). 1 rep retorna a própria carga. |
| `estimateAll1RM(loadKg, reps)` | As três fórmulas + média. All three formulas + average. |
| `loadFromPercent1RM(oneRepMaxKg, percent)` | Carga a partir de % do 1RM (0–100; até 150). |
| `percentOf1RM(loadKg, oneRepMaxKg)` | Carga expressa em % do 1RM. |
| `roundToIncrement(loadKg, incrementKg?)` | Arredonda para a anilha (padrão 2,5 kg). |
| `volumeLoad(entry)` | `sets × reps × loadKg` de um exercício. |
| `tonnage(entries)` / `tonelagem` | Soma do volume de carga (kg). |
| `weeklyVolume(entries)` / `volumeSemanal` | Total + volume e séries por grupo muscular. |
| `rpeToRir(rpe)` / `rirToRpe(rir)` | Conversão RPE (1–10) ↔ RIR. |
| `loadForRepsAndRir(oneRepMaxKg, reps, rir)` | Carga estimada p/ reps com RIR alvo (via Epley). |
| `suggestNextLoad(input)` / `sugerirProximaCarga` | Próxima carga por RIR/RPE (heurística documentada no código). |
| `doubleProgression(input)` | Progressão dupla dentro de uma faixa de reps. |
| `bmi(weightKg, heightM)` / `imc` | IMC. |
| `bmiCategory(bmi)` | Categoria OMS (adulto). WHO adult category. |

Todas as funções validam a entrada e lançam `TypeError`/`RangeError` com
mensagem clara em valores inválidos (zero, negativo, NaN, reps fracionadas…).
All functions validate input and throw `TypeError`/`RangeError` on bad values.

### Fórmulas / Formulas

- **Epley:** `1RM = carga × (1 + reps / 30)`
- **Brzycki:** `1RM = carga × 36 / (37 − reps)` (reps < 37)
- **Lombardi:** `1RM = carga × reps^0.10`
- **Volume de carga:** `séries × reps × carga`
- **IMC/BMI:** `kg / m²`

## Desenvolvimento / Development

```bash
npm install        # só devDependencies (TypeScript); runtime é zero-dep
npm test           # node:test direto no TypeScript (sem build, sem framework)
npm run typecheck  # tsc --noEmit (strict)
npm run build      # gera dist/ (JS + .d.ts)
npm run example
```

Os testes usam apenas `node:test` + `node:assert` e importam `src/*.ts`
diretamente — o Node ≥ 22.18 remove os tipos nativamente
(*type stripping*), então não há etapa de build para testar.
Tests use only `node:test` + `node:assert` against the TS sources; Node's
native type stripping means no build step is needed to test.

## Contribuir / Contributing

Veja [CONTRIBUTING.md](CONTRIBUTING.md). / See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença / License

[MIT](LICENSE) © 2026 Brenno
