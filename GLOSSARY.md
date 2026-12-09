# Glossary

Terms in pt-BR as the user sees them, with the name used in code.

| Term (UI) | Code | Meaning |
|---|---|---|
| Conta (label "Valor da conta") | `bill` | Amount on the bill before the tip, in cents. |
| Gorjeta | `tipPercent` / `tip` | Percentage added to the bill (default 10%), and the resulting amount in cents, rounded half-up to the cent. |
| Total | `total` | Bill plus tip, in cents. The parts always sum to it exactly. |
| Pessoas | `people` | How many people split the total; integer, 1 to 100. |
| Parte | `share` | What one person pays. Shares differ by at most 1 cent. |
| Racha | `split` | One calculation: bill, tip percent and people, with its total and shares. The history stores its inputs as an entrada. |
| Histórico | `history` | The saved rachas on this device, newest first, at most 50. |
| Entrada | `Entry` | One saved racha as stored: id, savedAt, bill, tipPercent, people. Tip, total and shares are recomputed, never stored. |
