# Validação desta entrega

- Cinco testes automatizados aprovados: interpretação, centavos, virada de mês, entradas inválidas e endpoints Fastify por injeção de requisições.
- TypeScript e build de produção aprovados.
- Esquema Prisma validado e cliente gerado.
- Auditoria npm: nenhuma vulnerabilidade conhecida no momento da instalação. Overrides fixam `effect` e `deepmerge-ts` em versões corrigidas; a geração do Prisma foi verificada com essas versões.
- PostgreSQL e Docker não estavam disponíveis no ambiente. Migrações, persistência e edição/exclusão com banco real ainda precisam de validação.
- Os servidores iniciaram, mas a checagem HTTP entre processos expirou neste ambiente; a interface não foi inspecionada em navegador. A API foi verificada com `app.inject`.
- Login, metas e IA externa ficam para a próxima etapa. O chat atual é um interpretador limitado por regras, explicitamente identificado na interface.

Veja o README para executar o projeto e o roteiro manual de persistência.
