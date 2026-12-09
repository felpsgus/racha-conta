# Product

<!--
Why this project exists and what comes next. Fill the vision during bootstrap with /grill-with-docs; keep the
backlog current as /triage and /to-spec move items. Short on purpose: details live in specs, decisions in ADRs.
-->

## Vision

- Problem: na hora de pagar a conta em grupo, alguém faz a conta no celular, erra a gorjeta ou os centavos, e depois ninguém lembra quanto foi.
- Audience: grupos de amigos em bar/restaurante; uma pessoa usa o app no celular.
- Value: informa valor da conta, gorjeta (%, padrão 10%) e número de pessoas e vê na hora quanto cada um paga, com a soma batendo exatamente com o total; os rachas anteriores ficam num histórico no aparelho.
- Non-goals: dividir por item consumido, pagamento/Pix, login, sincronizar entre aparelhos, app de loja.

## Success measures

| Measure | Target | How it is observed |
|---|---|---|
| Tempo para obter o valor por pessoa | < 15 s a partir da abertura | uso manual / teste e2e |
| Soma das partes = total com gorjeta | 100% dos casos, ao centavo | testes de unidade |

## Backlog

<!-- Ordered by priority, top first. Each item links to its inbox file or spec once one exists. Remove a row when its spec is released. -->

| # | Item | Why now | Source | Spec |
|---|---|---|---|---|
| 1 | Walking skeleton (web estática) | base para tudo | conversation | none yet |
| 2 | Calcular racha: conta + gorjeta % (padrão 10%) + pessoas; centavos distribuídos para a soma fechar | núcleo do produto | conversation | none yet |
| 3 | Histórico local (localStorage) dos rachas calculados | pedido explícito | conversation | none yet |

## Changelog

- 2026-12-08: created; vision and backlog from first conversation.
