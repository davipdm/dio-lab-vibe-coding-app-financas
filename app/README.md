# Clareia — finanças em conversa

Primeira implementação do exercício de Vibe Coding: React + TypeScript + Vite + Tailwind no frontend; Node.js + Fastify no backend; PostgreSQL + Prisma na persistência.

## Escopo desta entrega

- Registro de receitas e despesas por mensagem, com interpretação por regras locais (sem IA externa).
- Prévia editável e confirmação explícita; proteção contra repetição do mesmo pedido.
- Histórico, edição e exclusão com confirmação.
- Resumo mensal e distribuição por categoria; valores armazenados em centavos.
- Interface responsiva, estados vazios e mensagens de falha.

Esta versão é local e individual, sem autenticação. Não publique a API nem utilize dados financeiros reais. Login com isolamento por usuário, metas e integração com IA ainda não foram implementados.

## Executar

Requisitos: Node.js 22 ou superior com npm e Docker Compose (ou PostgreSQL instalado).

```powershell
Copy-Item .env.example .env
docker compose up -d
npm install
npm run db:generate
npm run db:migrate
npm run dev
```

Abra http://localhost:5173. A API escuta apenas em 127.0.0.1:3001. O Prisma lê `.env` para seus comandos; para executar a API com as variáveis, use o suporte a env do Node:

```powershell
node --env-file=.env --import tsx server/index.ts
```

Ou use `npm run dev`, que já carrega o arquivo `.env` para a API.

Sem Docker, crie um banco PostgreSQL e ajuste `DATABASE_URL` no `.env` antes das migrações.

## Verificar

```powershell
npm test
npm run build
```

Teste manual: envie `Gastei R$ 35 no almoço hoje`, confira e confirme. Registre `Recebi R$ 2.500,00 hoje`. O resultado do mês deve ser R$ 2.465,00. Edite a despesa para R$ 40,00 e confira R$ 2.460,00. Exclua a despesa e confira R$ 2.500,00. Atualize a página para verificar persistência.

O interpretador aceita hoje, ontem e DD/MM/AAAA. Ele é propositalmente limitado: revise sempre a prévia. Não é um agente de IA nem produz aconselhamento financeiro.

## Organização

- `src/`: interface.
- `server/`: API, interpretação e testes.
- `prisma/schema.prisma`: modelo do banco.
- `compose.yaml`: PostgreSQL local.

## Próximas etapas

1. Autenticação e isolamento de registros por usuário.
2. Metas e aportes separados das despesas.
3. Interpretação com IA no servidor, retornando dados estruturados validados.
4. Testes de integração com PostgreSQL e testes de acesso entre contas.

Projeto inspirado no desafio: https://github.com/davipdm/dio-lab-vibe-coding-app-financas
