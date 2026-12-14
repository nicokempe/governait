---
title: "The size of the Bundestag"
description: "Replaying the 2025 German election with 630, 500 and 400 seats shows how a smaller parliament would affect local winners, committee work and public spending."
subject: constitution-democracy
date: '2026-12-14'
summary: "With the 2025 votes and boundaries, cutting the Bundestag to 500 seats would more than double the number of constituencies whose winner misses out."
proposal: "Keep 630 seats and require any smaller design to preserve local access and committee scrutiny while demonstrating net savings."
related: [/atlas/how-germany-works, /questions/parliamentary-attendance, /atlas/every-100-euros]
sources:
  - title: "Bundeswahlgesetz"
    publisher: "Gesetze im Internet"
    url: "https://www.gesetze-im-internet.de/bwahlg/BJNR003830956.html"
    locator: "Sections 1 and 4–6, including the note to section 4(2), accessed 14 December 2026"
  - title: "Bundestagswahl 2025, Heft 3, Endgültige Ergebnisse"
    publisher: "Die Bundeswahlleiterin"
    url: "https://www.bundeswahlleiterin.de/en/dam/jcr/7f69d540-a0cd-4bb4-a8ab-86edaa6f1258/btw25_sitzberechnung.pdf"
    locator: "Tables 6.1.1–6.1.3, second votes by party and Land, constituencies won and seats awarded"
  - title: "Urteil des Zweiten Senats vom 30. Juli 2024"
    publisher: "Bundesverfassungsgericht"
    url: "https://www.bundesverfassungsgericht.de/SharedDocs/Downloads/DE/2024/07/fs20240730_2bvf000123.pdf?__blob=publicationFile&v=4"
    locator: "2 BvF 1/23 and joined cases, paragraphs 124 and 207–211 on electoral equality"
  - title: "Bevölkerung nach Nationalität und Bundesländern"
    publisher: "Statistisches Bundesamt"
    url: "https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bevoelkerung/Bevoelkerungsstand/Tabellen/bevoelkerung-nichtdeutsch-laender-basis-2022.html"
    locator: "31 December 2025, Deutschland, Insgesamt, accessed 14 December 2026"
  - title: "Bundestag beschließt die Einsetzung von 24 ständigen Ausschüssen"
    publisher: "Deutscher Bundestag"
    url: "https://www.bundestag.de/dokumente/textarchiv/2025/kw20-de-einsetzung-ausschuesse-1064982"
    locator: "15 May 2025, Mitgliederzahl in den Ausschüssen, all 24 standing committees"
  - title: "Entschädigung für die Abgeordneten des Deutschen Bundestages"
    publisher: "Deutscher Bundestag"
    url: "https://www.bundestag.de/abgeordnete/mdb_diaeten/mdb_diaeten-214848"
    locator: "Monthly compensation, waiver of the 2026 increase and expense allowance, accessed 14 December 2026"
  - title: "Mitarbeiter"
    publisher: "Deutscher Bundestag"
    url: "https://www.bundestag.de/abgeordnete/mdb_diaeten/1334d-260806"
    locator: "Monthly staff budget as of 1 May 2026, first paragraph, accessed 14 December 2026"
---

**Keep 630 seats.** In Baden-Württemberg, six of the 38 constituency winners missed out on a seat in 2025. At 500 seats the same votes would leave twelve winners out. At 400 seats the figure rises to sixteen. [1](#source-1) [2](#source-2)

## How a smaller chamber changes representation

Germany assigns seats by party vote. A constituency winner needs a seat within the party’s allocation in that state. Where several winners compete for too few seats, those with the highest local first-vote shares take priority. The Federal Constitutional Court upheld this condition under the guarantee of equal elections. Residents can still approach an MP elected from a party list. [1](#source-1) [3](#source-3)

| Measure | 630 seats | 500 seats | 400 seats |
| --- | ---: | ---: | ---: |
| Winners without a seat | 23 | 62 | 99 |
| Residents per MP | 132,487 | 166,934 | 208,668 |
| Committee places per MP | 1.18 | 1.49 | 1.86 |
| Annual base pay saved | €0 | €18.46m | €32.66m |

For the two averages we divide 83,467,117 residents at the end of 2025 and the original 744 places on 24 standing committees by each chamber size. These averages measure potential pressure on MPs. They cannot tell us how long a voter waits for an appointment or how well a committee examines a bill. [4](#source-4) [5](#source-5)

## What taxpayers could save

For each seat removed, multiply twelve months by €11,833.47 in base pay and €5,467.27 in expenses. Hold both rates fixed. Annual pay and expense allowances together would fall by **€26.99m at 500 seats or €47.75m at 400**. If every removed seat also used its entire €27,396 monthly staff budget and all those posts disappeared, the three budget lines together would fall by up to €69.73m or €123.36m respectively. [6](#source-6) [7](#source-7)

These are gross scenarios. Staff may move to shared offices. Building costs may barely change. A credible net range needs actual payroll, replacement services, lost tax receipts, pension effects and one-off transition costs. We would book no savings yet. A separate pay cut requires recalculating the bill on the remaining seats.

## When to reconsider

We give local access and scrutiny priority over a smaller payroll. Reject a design if, on the same ballots, a larger share of constituency winners would miss out. Both cuts fail that test. A smaller chamber with fewer, larger districts deserves a separate simulation because travel times could rise even if more winners take office.

First, the Bundestag administration should test shared purchasing for constituency offices for one year within its existing budget. Compare full costs and appointment waits with similar offices retaining their own purchasing. End the trial if either worsens.

Before Parliament changes the size by law, publish the proposed boundaries, election replay, committee schedules and independently reviewed costs. Give voters and smaller parliamentary groups 60 days to flag errors. Require equal voting rights, no increase in conflicting committee assignments and positive net savings under conservative assumptions. If access or scrutiny deteriorates after a change, restore the previous size at the following election.

## Reproduce the seat allocation

Hold the 299 constituencies, votes and qualifying parties fixed. Divide second votes by a common divisor and round to the nearest whole seat. Adjust the divisor until seats sum to the target, then repeat within each party across its state lists. In each party and state, count any constituency wins above that allocation. The 630-seat calculation reproduces the official result. The smaller chambers are simulations. [1](#source-1) [2](#source-2)

| Party | 630 | 500 | 400 |
| --- | ---: | ---: | ---: |
| CDU | 164 | 131 | 104 |
| AfD | 152 | 120 | 96 |
| SPD | 120 | 95 | 76 |
| Greens | 85 | 67 | 54 |
| Die Linke | 64 | 51 | 41 |
| CSU | 44 | 35 | 28 |
| SSW | 1 | 1 | 1 |

Each cell below shows **seats / constituency winners without a seat**.

| State | 630 | 500 | 400 |
| --- | ---: | ---: | ---: |
| Schleswig-Holstein | 25 / 1 | 20 / 3 | 16 / 4 |
| Mecklenburg-Vorpommern | 13 / 1 | 9 / 2 | 8 / 3 |
| Hamburg | 13 / 0 | 11 / 0 | 8 / 1 |
| Niedersachsen | 65 / 0 | 52 / 2 | 41 / 6 |
| Bremen | 5 / 1 | 5 / 1 | 2 / 1 |
| Brandenburg | 21 / 1 | 15 / 3 | 13 / 4 |
| Sachsen-Anhalt | 16 / 1 | 14 / 2 | 10 / 3 |
| Berlin | 24 / 0 | 18 / 0 | 16 / 0 |
| Nordrhein-Westfalen | 136 / 0 | 108 / 7 | 86 / 15 |
| Sachsen | 30 / 1 | 25 / 4 | 21 / 6 |
| Hessen | 45 / 5 | 36 / 8 | 29 / 10 |
| Thüringen | 18 / 0 | 13 / 1 | 11 / 2 |
| Rheinland-Pfalz | 31 / 3 | 25 / 5 | 20 / 7 |
| Bayern | 101 / 3 | 80 / 12 | 64 / 19 |
| Baden-Württemberg | 79 / 6 | 63 / 12 | 52 / 16 |
| Saarland | 8 / 0 | 6 / 0 | 3 / 2 |
