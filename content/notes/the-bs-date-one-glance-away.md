---
title: "The BS date, one glance away"
excerpt: "Why I built a Bikram Sambat calendar for the Windows desktop with .NET and WPF, and why it ships with 48 unit tests."
track: notes
publishedAt: 2026-10-30
tags: [.NET, WPF, Testing]
---

In Nepal we live with two calendars. Offices, schools and festivals run on Bikram Sambat (BS), while phones and laptops show the Gregorian date. So the BS date is usually something you have to look up.

I wanted it on the desktop instead, so I built a calendar app for Windows with WPF on .NET 10.

## Widgets that stay out of the way

There are three always-on-top widgets: small, medium and large. They remember where you put them and roll over to the new date at midnight on their own. The app lives in the system tray, so closing a widget never closes the app.

## Tested, not trusted

Everything depends on converting dates between BS and AD. There is no simple formula for that, because BS month lengths change from year to year, so the app works from bundled calendar data for BS 2081 to 2087. Every round trip through the converter is checked by tests rather than taken on faith.

Outside that range the app degrades instead of crashing: an out-of-range date is a handled case. In all, 48 unit tests cover the converter, events, holidays, reminders and both export formats, .ics and CSV.

## Small touches

English and Nepali throughout, with Nepali numerals. Public holidays marked on the calendar. Reminders for your own events. Light and dark themes.

The code is [on GitHub](https://github.com/Nelessx/CalanderAppWin), and the full write-up is on the [project page](/development/nepali-calendar).
