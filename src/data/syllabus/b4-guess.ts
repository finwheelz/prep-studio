/** Guesstimates: the method for a written, timed answer. Anchors carry their source and year. */
import { Card_, R, T } from "./build";

T("pg-guess", "aptitude", "Business problem solving", "Guesstimates: a written answer in 25 minutes", "Build a formula, choose numbers you can defend, check the result by a second route.", `
**When it appears.** Consulting and analytics tests often end with one written guesstimate, 20 to 30 minutes long. Others hide the same arithmetic in multiple-choice questions at 1 to 2 minutes each.

**Core idea.** You are marked on a formula that a stranger could follow. The number only has to be sensible.

**The answer in seven steps**

1. **Scope.** What is counted, where, per day or per year? Write it down.
2. **Formula in words,** before any number.
3. **Split** only where behaviour differs: weekday and weekend, busy and quiet hours, men and women.
4. **Assume** round numbers, each with a short reason.
5. **Calculate** with units on every line.
6. **Second route.** Reach the same quantity in another way, or compare with a figure you know.
7. **Answer** in one sentence: number, range, and the assumption that matters most.

**Plan for 25 minutes:** scope and formula 5, assumptions 7, arithmetic 6, second route 4, final sentence and check 3.

**Which route?**

| The question has | Start from | Formula |
|---|---|---|
| A place with limited room (a shop, a pump) | Supply | units × uses per hour × busy hours × share in use |
| Many people doing something | Demand | people × share who do it × times a year × amount |
| A business's income | Streams | Σ customers × spend, one line per stream |
| Staff for a service | Work | hours of work in a year ÷ hours one person gives |
| Things that last for years | Stock and flow | growth of the stock + replacements |
| Weight, water, paint | Size | area or volume × amount per unit |

**Easy example.** Tea sold by one stall in a day: 12 hours, of which 4 are busy. 4 × 60 cups + 8 × 20 cups = 400 cups. Check: one cup a minute in the busy hours is possible for one person with a big kettle.

**Hard example.** Fridges sold in India in a year. The tempting formula is fridges in use ÷ years of life. That is only the **average** yearly sale over one lifetime, so in a growing market it is too low for this year. It is also not the number of replacements, because the fridges that wear out **now** were bought when far fewer homes had one. Split it: homes buying their first fridge + new households + replacements of the fridges in use one lifetime ago. The full solution is in the case room.

**Numbers worth knowing (India)**

| Quantity | Value | Year |
|---|---|---|
| People | about 140 crore (official projection) | 2024 |
| Households | about 33.5 crore, 4.2 people each | 2024 |
| Homes with a TV | 61% rural, 79% urban | 2024 |
| Homes with a fridge | 33% rural, 68% urban | 2024 |
| Homes with a washing machine | 11% rural, 40% urban | 2024 |
| Petrol pumps | about 1 lakh | end of 2025 |
| Water planned per person in a city with sewers | 135 litres a day | norm |
| Rain in Hyderabad | about 86 cm a year | long-term average |

**Arithmetic habits.** 1 lakh = 10⁵, 1 crore = 10⁷. ₹1 lakh a day ≈ ₹3.65 crore a year. 1 mm of rain on 1 m² = 1 litre. Round 365 to 360 only when everything else is rough too, and say so.

**The range.** Give each uncertain input a low and a high value. The one that moves the result most is the one to name. For a range, move the **two** strongest inputs together.

**When the shortcut fails.** A second route that uses the same guess is not a check. If both routes contain "60% of people", they will agree even when 60% is wrong.

**Traps.** Pairs and pieces. Per day and per year. A home buys, a person uses. Average demand where the busiest hour decides. Five digits of precision on a guess.

**One-screen revision.** Scope → formula in words → split → reasons → units → second route → one sentence with a range.
`, { resources: [R("Data For India: household assets", "https://www.dataforindia.com/households-assets/", "Household survey 2023-24: the source of the table's household rows"), R("Outlook Business: petrol pumps", "https://www.outlookbusiness.com/news/indias-petrol-pump-count-crosses-1-lakh-doubles-in-a-decade", "1,00,266 pumps, November 2025"), R("Hyderabad rainfall normals", "https://ds.data.jma.go.jp/gmd/tcc/tcc/products/climate/normal/parts/NrmMonth_e.php?stn=43128", "Tokyo Climate Center; the months add up to 862.5 mm")] });
Card_("pg-guess-c1", "Things that last for years: how many are sold in a year?", "Growth of the stock + replacements of what was bought one lifetime ago.", "pg-guess");
Card_("pg-guess-c2", "How many staff cover a post all year?", "Shifts needed in a year ÷ shifts one person works in a year.", "pg-guess");
Card_("pg-guess-c3", "When is a second route a real check?", "When it doesn't use the guess that you are unsure about.", "pg-guess");
