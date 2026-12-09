# Changelog

User-visible changes, newest first. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow [Semantic Versioning](https://semver.org/) once the project has releases. One line per change, linking its spec (`specs/<slug>/spec.md`).

## Unreleased

## [0.1.0] - 2026-12-09

First release, published at https://felpsgus.github.io/racha-conta/ (GitHub Pages, manual deploy).

### Added

- Histórico de rachas: salvar o racha, ver os últimos 50 neste aparelho, apagar um, limpar tudo e reabrir um no cálculo ([spec](specs/history/spec.md)).
- Calcular o racha: conta, gorjeta (10% padrão) e pessoas mostram gorjeta, total e quanto cada um paga, com os centavos distribuídos para a soma fechar ([spec](specs/split/spec.md)).
- Walking skeleton: "Racha Conta" page, storage module, unit/e2e/accessibility tests and CI on Ubuntu and Windows ([spec](specs/skeleton/spec.md)).
