---
tool: hours
keyword: "stundenrechner"
secondary: ["stunden in dezimal", "stunden addieren", "stunden zusammenrechnen", "dezimalstunden", "zeiten addieren", "uhrzeit rechner", "industrieminuten rechner"]
title: "Stundenrechner – Stunden addieren & Dezimal umrechnen"
description: "Stundenrechner: Stunden zwischen zwei Uhrzeiten berechnen, Zeiten addieren und Stunden:Minuten in Dezimalstunden (Industrieminuten) umrechnen."
h1: "Stundenrechner"
answer: "Mit dem Stundenrechner berechnen Sie die Dauer zwischen zwei Uhrzeiten abzüglich Pause, addieren oder subtrahieren beliebig viele Zeiten und rechnen Stunden:Minuten in Dezimalstunden um. Faustregel: Minuten geteilt durch 60 ergibt den Dezimalanteil – 45 Minuten sind 0,75 Stunden, 7:45 also 7,75 Stunden."
related: ["worktime", "minutes", "overtime", "wage"]
updated: 2026-12-20
author: author
reviewed: true
faq:
  - q: "Wie rechne ich Minuten in Dezimalstunden um?"
    a: "Teilen Sie die Minuten durch 60. Beispiel: 20 Minuten ÷ 60 = 0,33 Stunden. 8 Stunden 20 Minuten sind also 8,33 Stunden."
  - q: "Was sind Industrieminuten?"
    a: "Bei Industrieminuten wird eine Stunde in 100 statt in 60 Teile geteilt. 15 Minuten entsprechen 25 Industrieminuten, 30 Minuten 50 und 45 Minuten 75."
  - q: "Wie addiere ich Stunden mit Minuten richtig?"
    a: "Addieren Sie zuerst die Minuten und wandeln Sie jede volle 60 in eine Stunde um. 7:45 + 1:30 = 8 Std. 75 Min. = 9:15. Der Rechner erledigt das automatisch."
  - q: "Kann ich Zeiten über Mitternacht berechnen?"
    a: "Ja. Ist die Endzeit früher als die Startzeit, rechnet der Stundenrechner bis zum nächsten Tag, zum Beispiel 22:00 bis 6:00 Uhr = 8 Stunden."
---

## So funktioniert's

Der Stundenrechner hat drei Teile:

1. **Stunden zwischen zwei Uhrzeiten:** Beginn, Ende und Pause eingeben – Sie erhalten die Dauer in Stunden:Minuten, Industriestunden und Minuten.
2. **Stunden addieren und subtrahieren:** Geben Sie beliebig viele Zeiten ein, etwa die Arbeitszeiten einer Woche. Erlaubt sind Eingaben wie `7:30`, `7,5`, `45m` oder `2h 15m`. Mit „−“ ziehen Sie eine Zeit ab.
3. **Umrechnung:** Dezimalstunden in Stunden:Minuten und zurück – inklusive Tabelle aller Minutenwerte.

## Beispiele

| Rechnung | Stunden:Minuten | Dezimal |
| --- | --- | --- |
| 8:00 bis 17:00, 45 Min. Pause | 8:15 | 8,25 |
| 7:30 + 8:15 + 6:45 | 22:30 | 22,50 |
| 40:00 − 37:30 | 2:30 | 2,50 |
| 22:00 bis 6:00, 30 Min. Pause | 7:30 | 7,50 |

## Formel

- **Dauer** = Ende − Beginn − Pause (bei Ende vor Beginn + 24 Stunden).
- **Dezimalstunden** = Stunden + Minuten ÷ 60.
- **Stunden:Minuten aus Dezimal** = ganze Zahl als Stunden, Nachkommaanteil × 60 als Minuten. Beispiel: 7,4 Stunden = 7 Stunden + 0,4 × 60 = 24 Minuten → 7:24.
- **Industrieminuten** = Minuten ÷ 60 × 100.

Viele Lohnabrechnungen und Zeiterfassungssysteme arbeiten mit Dezimalstunden, weil man damit direkt mit dem Stundenlohn multiplizieren kann: 7,75 Stunden × 16 € = 124 €.

## Schichten über Mitternacht

| Beginn | Ende | Pause | Arbeitszeit | Dezimal |
| --- | --- | --- | --- | --- |
| 22:00 | 06:00 | 30 Min. | 7:30 | 7,50 |
| 21:00 | 05:30 | 45 Min. | 7:45 | 7,75 |
| 18:00 | 02:15 | 30 Min. | 7:45 | 7,75 |
| 23:30 | 07:45 | 45 Min. | 7:30 | 7,50 |

Liegt das Ende vor dem Beginn, rechnet der Stundenrechner automatisch über Mitternacht: Bis 24 Uhr und ab 0 Uhr werden addiert, dann wird die Pause abgezogen.

## Wochensumme und Soll-Stunden

Eine Woche mit 7:30 + 8:15 + 8:00 + 7:45 + 6:30 Stunden ergibt 38:00 Stunden. Bei einem Vertrag über 40 Stunden fehlen 2:00 Stunden, bei 37,5 Stunden sind es 0:30 Überstunden. Plus- und Minusstunden über mehrere Wochen verwaltet der [Überstundenrechner](/de/ueberstundenrechner/).

Zum Abrechnen werden Stunden meist als Dezimalzahl gebraucht: 38:00 Stunden sind 38,00, 38:20 Stunden sind 38,33. Eine Tabelle für jede Minute finden Sie unter [Industrieminuten](/de/arbeitszeit/industrieminuten-tabelle/).

## Varianten

- **Arbeitszeit über mehrere Tage mit Pausenprüfung:** [Arbeitszeitrechner](/de/arbeitszeitrechner/).
- **Überstunden aus Soll- und Ist-Zeit:** [Überstundenrechner](/de/ueberstundenrechner/).
- **Lohn für eine Stundenzahl:** [Stundenlohnrechner](/de/stundenlohnrechner/).

## Häufige Fehler

- **7,30 ist nicht 7:30.** 7,30 Dezimalstunden sind 7 Stunden und 18 Minuten.
- **Minuten nicht über 60 hinaus addieren.** 7:45 + 0:30 ergibt 8:15, nicht 7:75.
- **Pause vergessen.** Die Anwesenheit von 8 bis 17 Uhr sind 9 Stunden; nach 45 Minuten Pause bleiben 8:15 Arbeitszeit.
