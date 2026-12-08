# Changelog

Todas as mudanças relevantes do projeto ficam registradas aqui. O formato segue o
[Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e as versões seguem o
[Versionamento Semântico](https://semver.org/lang/pt-BR/).

Ao criar a tag de uma versão (`vX.Y.Z`), o pipeline usa a seção correspondente deste arquivo como notas da
GitHub Release.

## [Não publicado]

## [1.0.0] - 2026-12-08

Primeira versão publicada. A aplicação passa a ser testada, analisada, empacotada, publicada e monitorada
automaticamente a cada mudança.

### Adicionado

- **Aplicação:** carta de vinhos com busca e filtros, detalhe dos rótulos, harmonização por prato, agenda de eventos,
  reserva de mesa e favoritos.
- **Rastreabilidade:** o rodapé mostra a versão e o commit publicados, e o build gera um `version.json` com essas
  informações.
- **Testes:** 318 testes automatizados (unitários, de integridade dos dados e de interface), com cobertura mínima
  obrigatória.
- **Qualidade:** checagem de tipos (TypeScript `strict`), lint e análise estática (oxlint) e formatação (Prettier).
- **Pipeline CI/CD no GitHub Actions:** dependências, qualidade, testes, segurança, build, deploy e smoke test.
- **Segurança:** auditoria das dependências (`npm audit` e Dependency Review), verificação de assinaturas dos
  pacotes, busca de credenciais (Gitleaks), SAST (CodeQL) com bloqueio de alertas graves, Dependabot e política de
  segurança.
- **Deploy contínuo** no GitHub Pages a cada merge na `main`, seguido de smoke test na produção.
- **Monitoramento:** health check agendado a cada 30 minutos, com abertura e fechamento automáticos de uma issue de
  indisponibilidade.
- **Docker:** imagem multi-stage servida por nginx sem root, executada, testada e analisada (Grype) no pipeline e
  publicada no GitHub Container Registry.
- **Releases:** tags de versão geram uma GitHub Release com o build, o SBOM, os checksums e uma atestação de
  proveniência.

### Alterado

- A versão mínima do Node.js passa a ser a 22.12, a mesma usada no pipeline.

[Não publicado]: https://github.com/ViCtOrHenr1que/vinhos_SPA/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/ViCtOrHenr1que/vinhos_SPA/releases/tag/v1.0.0
