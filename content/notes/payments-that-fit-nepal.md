---
title: "Payments that fit Nepal"
excerpt: "In my restaurant system, diners pay with eSewa or Khalti and orders reach the kitchen live over Socket.IO: one flow instead of three."
track: notes
publishedAt: 2026-10-30
tags: [MERN, Socket.IO, Payments]
---

Most payment tutorials reach for a card processor. In Nepal, most people pay with a wallet, so my Restaurant Management System uses the country's two common gateways instead: eSewa and Khalti.

## One flow, not three

Restaurants usually treat ordering, the kitchen and payment as separate steps. Here they are one flow. A diner orders at the table and pays with eSewa or Khalti. The order appears on the chef's screen straight away, and when the chef marks it ready, the diner sees that too.

Socket.IO carries the order's state in both directions, so neither the kitchen nor the diner has to refresh the page.

## Three roles, three dashboards

Diners, chefs and admins each get their own dashboard. The admin manages the menu, orders and users, with charts for an overview. Sign-in uses JWT, with Google as an alternative.

## The stack

React with Vite on the front end; Node.js, Express and MongoDB behind it; Tailwind CSS for the styling.

The code is [on GitHub](https://github.com/Nelessx/Restaurant-Management-System), and the full write-up is on the [project page](/development/restaurant-management-system).
