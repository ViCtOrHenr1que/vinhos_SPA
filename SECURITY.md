# Política de segurança

## Versões suportadas

Somente a versão publicada a partir da branch `main` recebe correções de segurança.

## Como reportar uma vulnerabilidade

**Não abra uma issue pública.** Use o reporte privado do GitHub: aba **Security → Report a vulnerability** deste
repositório. Descreva o problema, os passos para reproduzi-lo e o impacto esperado. O retorno é feito em até 7 dias.

## Como o projeto se protege

A aplicação não tem backend nem guarda credenciais: os dados do usuário (favoritos e reservas) ficam apenas no
`localStorage` do próprio navegador. Mesmo assim, todo código passa pelas verificações abaixo antes de ser publicado:

| Verificação                                         | Ferramenta                           | Quando                     |
| --------------------------------------------------- | ------------------------------------ | -------------------------- |
| Vulnerabilidades conhecidas nas dependências        | `npm audit`, Dependency Review       | Todo push e pull request   |
| Integridade e proveniência dos pacotes              | `npm audit signatures`               | Todo push e pull request   |
| Credenciais no código e no histórico                | Gitleaks + secret scanning do GitHub | Todo push e pull request   |
| Análise estática de segurança (SAST)                | CodeQL (`security-extended`)         | Todo push e pull request   |
| Vulnerabilidades nos pacotes da imagem Docker       | Grype                                | Todo push e pull request   |
| Atualização de dependências, actions e imagens base | Dependabot                           | Semanalmente               |

A imagem Docker executa o nginx sem privilégios de root, contém apenas os arquivos estáticos do build e envia
cabeçalhos de segurança (CSP, `X-Frame-Options`, `X-Content-Type-Options`, entre outros).

Detalhes no [README](README.md#10-segurança).
