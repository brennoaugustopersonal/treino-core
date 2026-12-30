# Contribuindo / Contributing

Obrigado pelo interesse! / Thanks for your interest!

## Regras da casa / House rules

1. **Zero dependências de runtime.** Nada de `dependencies` no `package.json`.
   Zero runtime dependencies — devDependencies only, and keep them minimal.
2. **Testes com `node:test`.** Toda função nova ou mudança de comportamento
   precisa de teste em `test/`. Sem framework externo.
   Every new function or behavior change needs a `node:test` test.
3. **Sintaxe TS "apagável" (erasable).** O código roda direto no Node via
   *type stripping*: sem `enum`, `namespace` ou parameter properties.
   Imports relativos sempre com extensão `.ts` (o build reescreve para `.js`).
   Erasable TypeScript syntax only; relative imports end in `.ts`.
4. **Validação de entrada.** Funções públicas validam e lançam
   `TypeError`/`RangeError` com mensagem clara. Public functions validate input.
5. **Documente a fórmula.** Função nova de cálculo cita a fórmula e as
   limitações no JSDoc e na tabela da API do README.
   New calculators document formula and limits in JSDoc + README API table.

## Fluxo / Workflow

```bash
npm install
npm test
npm run typecheck
npm run build
```

- Abra uma issue antes de mudanças grandes de API. / Open an issue before
  large API changes.
- PRs pequenos e focados; descreva o que mudou e por quê (PT ou EN).
  Small, focused PRs; describe what changed and why (PT or EN).
- Não inclua segredos, chaves ou dados pessoais em commits.
  Never commit secrets, keys or personal data.

## Licença / License

Ao contribuir, você concorda que sua contribuição é licenciada sob a
[licença MIT](LICENSE) do projeto.
By contributing, you agree your contribution is licensed under the project's
[MIT license](LICENSE).
