# Greg — instruções para o Claude Code

Greg é um VTT 2D multiplayer em tempo real (estilo Owlbear Rodeo) para as mesas de RPG do Pedro.
O plano completo está em `PLANO.md`. Leia antes de começar qualquer fase e siga as decisões de lá.

## Fase atual

**Fase 0 · Fundação.** A pasta ainda está vazia.
Entregas: monorepo, TypeScript, Git; site e servidor publicados online; login do mestre no Supabase; tela de criar sala.
Pronto quando: o site abre online e cria uma sala ligada ao servidor.

Ao terminar uma fase, atualize esta seção com a próxima fase do `PLANO.md`.

## Regras obrigatórias

1. **Tempo real em tudo.** Nenhuma alteração fica só no navegador de quem fez. Toda mudança (itens, cena, sala, permissões, dados, iniciativa) passa pelo servidor e é repassada a quem pode ver. Veja a tabela na seção 2 do `PLANO.md`. Nada pode ser construído "só local" para sincronizar depois.
2. **Servidor autoritativo.** O servidor confere permissões, grava e rola os dados. Itens ocultos nunca são enviados para jogadores.
3. **O cliente nunca acessa o banco diretamente.** Só o servidor fala com o PostgreSQL.
4. **Sem fichas e sem barras nos tokens.** Não integrar com o site de fichas do KB. Token é imagem + nome.
5. **Projeto separado do VTT 3D.** Não compartilhar código, contas, servidor nem imagens com ele.
6. **Segredos fora do código.** Senhas e chaves em `.env` (no `.gitignore`) e, no Fly.io, via `fly secrets set`. Nunca no `fly.toml` nem no Git.
7. **Preparado para virar app.** Motor do canvas em `packages/engine` sem depender do React; tipos, schemas e regras em `packages/shared`.
8. **Não copiar código do Owlbear Rodeo.** A versão 1.0 tem licença não comercial; usar só como referência de ideias. Nome e visual próprios.

## Stack

- Monorepo pnpm: `apps/web`, `apps/server`, `packages/engine`, `packages/shared`
- Front: React + TypeScript + Vite, canvas em PixiJS (WebGL), estado em Zustand
- Servidor: Node.js + TypeScript + Socket.io
- Validação: Zod, no `packages/shared`
- Banco e login: Supabase (PostgreSQL + Auth); jogadores entram como convidados, sem conta
- Imagens: Supabase Storage, convertidas para WebP no upload
- Hospedagem: servidor no Fly.io, site na Vercel ou Cloudflare Pages

## Infra já criada

- **Supabase:** projeto criado. "Grant API access to new tables automatically" desligado; RLS automático ligado. O servidor se conecta direto no PostgreSQL com a senha do banco (o Pedro tem a senha; peça para ele colocar no `.env`).
- **Fly.io:** app `greg-vtt-server`, organização de slug `personal`. Ainda sem deploy.
  - Primeiro deploy: `fly launch` em `apps/server` usando o app existente, recusar o banco do Fly, depois `fly deploy`.
  - O servidor deve escutar em `0.0.0.0` na `internal_port` do `fly.toml` (8080 por padrão).

## Convenções

- Interface do site em português do Brasil.
- TypeScript em modo strict.
- Logins, senhas e aprovações de conta são sempre feitos pelo Pedro.
- Cada fase só termina quando passa no critério "pronto quando" do `PLANO.md`.
