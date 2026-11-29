---
title: "Stock is not a number"
excerpt: "Why my pharmacy system tracks every medicine by batch and expiry date instead of one quantity, and how ABP keeps that rule in one place."
track: notes
publishedAt: 2026-10-30
tags: [.NET, ABP Framework, Angular]
---

Most stock systems start with one number per product: 120 strips of paracetamol. For a pharmacy, that number hides what matters. Those strips arrived in different batches, and each batch expires on its own date.

## Batches, not totals

In my Pharmacy System, every purchase adds to a specific batch, and every sale takes from a specific batch and expiry lot. Stock on hand is the sum of those lots, not a field someone edits.

That lets the point of sale do the right thing by itself. It picks the lot that expires first (first-expiry, first-out), and the dashboard shows expiring stock while there is still time to sell it, not after it has to be written off.

## One rule, one place

The system is built on the ABP Framework with .NET 10, using a layered, domain-driven design, with an Angular 20 front end and PostgreSQL. Nine modules share one domain model, and a single StockManager domain service owns the stock rule. Purchases, sales and the point of sale all go through it, so the rule cannot drift between screens.

## Real roles from day one

A pharmacy counter is not run from one admin account. The system starts with three roles, Manager, Pharmacist and Cashier, and ABP's permissions decide what each one can see and do.

The code is [on GitHub](https://github.com/Nelessx/PharmacySystem_ABP-.NET-), and the full write-up is on the [project page](/development/pharmacy-system).
