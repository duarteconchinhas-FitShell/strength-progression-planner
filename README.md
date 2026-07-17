# Strength Progression Planner

A dependency-free web tool that turns a rep-max test into a periodized training
table. Estimate 1RM from any reps-to-failure set, then generate a week-by-week
progression using linear, daily-undulating, or block periodization models.

**[Live demo](https://duarteconchinhas-fitshell.github.io/strength-progression-planner/)**

## What it does

1. **1RM estimation** — enter weight and reps-to-failure, get estimates from
   three standard formulas (Epley, Brzycki, Lombardi) plus their average.
2. **Progression generation** — pick a periodization model and number of weeks,
   get a full table of %1RM, target load, sets, and reps per session.
3. **CSV export** — download the table to hand to an athlete or drop into a
   training log.

## Periodization models

- **Linear** — intensity rises, volume falls, over the full block. Simple,
  predictable, good for less-trained lifters or a lead-in to a peak.
- **Daily undulating (DUP)** — three qualities (hypertrophy, strength, power)
  rotated within the week, each nudged upward block over block.
- **Block** — accumulation → transmutation → realization, following the
  classical Verkhoshansky structure.

## Usage

Open `index.html` in a browser, or use the live demo. No build step, no
server, no dependencies.

## References

- Epley B (1985). *Poundage Chart*. Boyd Epley Workout.
- Brzycki M (1993). Strength testing — predicting a one-rep max from reps-to-fatigue. *JOPERD* 64(1).
- Lombardi VP (1989). *Beginning Weight Training*.
- Baechle TR, Earle RW, eds. (2008). *NSCA Essentials of Strength Training and Conditioning*, 3rd ed.

## Roadmap

- [ ] Autoregulation mode using RPE/RIR instead of fixed %1RM
- [ ] Deload week auto-insertion every N weeks
- [ ] Multi-lift program builder (squat/bench/deadlift concurrently)
- [ ] Printable PDF export

## License

MIT — see [LICENSE](LICENSE).
