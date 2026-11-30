# Greg — Plano do projeto

VTT 2D multiplayer em tempo real, no navegador, no estilo do Owlbear Rodeo, para as mesas de RPG do Pedro (sistema KB).
Site primeiro; app (celular e PC) em "Coisas para depois", mas com a arquitetura preparada desde o início.

Documento completo, com a pesquisa sobre o Owlbear Rodeo: https://claude.ai/artifact/6qAVjtES3szXH4t51eMCMq
Atualizado em: 2026-11-29

---

## 1. Decisões tomadas

| Tema | Decisão |
| --- | --- |
| Nome do site | Greg |
| Fichas | Sem integração com o site de fichas do KB. Nada de ficha nem barras nos tokens: o token é só imagem e nome. |
| VTT 3D | Segue em paralelo, como projeto totalmente separado. Não compartilha contas, servidor nem imagens com o Greg. |
| Dados no MVP | Rolagem 2D animada com fórmulas livres (ex.: `2d6+3`). Dados 3D com física ficam para a Fase 6. |
| Tamanho da mesa | 6 a 8 pessoas, contando o mestre. |
| Hospedagem | Supabase (banco, login, imagens) + Fly.io (servidor de tempo real). Site na Vercel ou Cloudflare Pages. |
| Ferramenta de desenvolvimento | Claude Code, nesta pasta. |

---

## 2. Regra obrigatória: tempo real

**Nenhuma alteração fica só no navegador de quem fez.** Tudo passa pelo servidor e chega a todos que podem ver em menos de 1 segundo, desde a Fase 1.

| Alteração | Como chega aos outros | Fica salva? |
| --- | --- | --- |
| Itens do mapa: tokens, mapas, névoa, desenhos, textos, paredes, luzes | Operação pelo servidor | Sim |
| Movimento em andamento: arrastar token, régua, desenho sendo traçado | Transmissão ao vivo, ~20 por segundo | Só o resultado final |
| Cena: trocar a cena ativa, grade, cor da névoa | Operação pelo servidor | Sim |
| Sala: jogadores, papéis, permissões, pedidos de acesso | Operação pelo servidor | Sim |
| Dados e iniciativa | Operação; o servidor rola os dados | Sim |
| Imagem nova ou trocada | Upload no storage e depois operação com o endereço | Sim |
| Ponteiro, cursores, sincronizar visão | Transmissão ao vivo | Não |

Se a conexão cair: o cliente avisa na tela, não aceita alterações e, ao voltar, recebe tudo o que mudou nesse meio-tempo.

### Como a sincronização funciona

1. O cliente aplica a mudança na hora (otimista) e envia uma operação pequena: adicionar, alterar campos ou apagar um item.
2. O servidor confere a permissão, grava, dá um número de sequência e repassa só para quem pode ver aquele item.
3. Se o servidor recusar, o cliente desfaz. Ao reconectar, o cliente pede tudo o que mudou depois da última sequência que conhece.
4. Arrastar um token envia posições intermediárias limitadas (~20/s) e grava só a posição final.

### Segurança

- O servidor é a fonte da verdade. **Itens ocultos nunca são enviados para jogadores**, para ninguém espiar pelo navegador.
- O cliente nunca acessa o banco diretamente. No Supabase, "Grant API access to new tables" está desligado e o RLS automático está ligado.
- Os dados são rolados no servidor.

---

## 3. Escopo

| Recurso | Como fica no Greg | Fase |
| --- | --- | --- |
| Cenas, mapas, tokens, grade | Grade quadrada e hexagonal primeiro; isométrica depois | 1 |
| Salas com link e pedido de acesso | Jogador entra sem conta, só com um nome | 2 |
| Papéis Mestre e Jogador | Com passagem do posto de mestre | 2 |
| Sincronizar visão | Ligar "todos veem o que o mestre vê" e levar todos uma vez até a visão do mestre | 2 |
| Permissões por ferramenta | Criar / editar / apagar, configuradas por sala | 3 |
| Névoa manual | Polígono, pincel e retângulo; revelar e cobrir | 3 |
| Itens ocultos | Servidor não envia ao jogador o que ele não pode ver | 3 |
| Desenho, régua, ponteiro, texto | Versão simples primeiro | 3 |
| Dados | Fórmulas livres, rolagem oculta e histórico | 4 |
| Iniciativa | No núcleo, compartilhada com o grupo | 4 |
| Modo TV | Tela só de visualização para a TV da mesa presencial, sem interface e respeitando a névoa | 5 |
| Assets com tags e busca | Com conversão para WebP no upload | 5 |
| Névoa dinâmica (paredes e luzes) | Mais tarde | 6 |
| Clima e efeitos, prefabs, dados 3D | Mais tarde | 6 |
| Fichas e barras no token | **Fora** | — |
| Planos pagos e limites | **Fora**: a mesa é só do grupo | — |
| Névoa automática por IA, extensões de terceiros | Coisas para depois | — |

---

## 4. Arquitetura e stack

```
 Mestre (navegador)   Jogadores (navegador/celular)   Modo TV
          \                    |                      /
           Site: React + TypeScript + Vite · PixiJS · Zustand
              |  WebSocket (operações)            |  imagens (CDN)
              v                                   v
   Servidor em tempo real (Fly.io)  --autoriza-->  Supabase Storage
   Node.js + TypeScript + Socket.io
   - confere permissões e grava cada mudança
   - filtra itens ocultos por papel
   - rola os dados
        |  grava e lê                  |  valida login
        v                              v
   PostgreSQL (Supabase)          Supabase Auth (mestre)
```

| Camada | Escolha | Por quê |
| --- | --- | --- |
| Front-end | React + TypeScript + Vite | O mesmo código vira PWA e app depois |
| Canvas | PixiJS (WebGL) | Rápido com mapas grandes e muitos tokens; névoa e efeitos por shader |
| Estado no cliente | Zustand | Simples e funciona fora do React, dentro do motor do canvas |
| Tempo real | Node.js + Socket.io | Salas, reconexão e plano B de conexão prontos |
| Banco e contas | Supabase (PostgreSQL + Auth) | Plano gratuito; só o mestre precisa de conta |
| Imagens | Supabase Storage | Upload direto do navegador; o servidor só autoriza |
| Regras compartilhadas | Pacote com tipos e validação (Zod) | Mesmas regras no site, no servidor e no app |
| Hospedagem | Site na Vercel ou Cloudflare Pages; servidor no Fly.io | WebSocket precisa de servidor sempre ligado |
| Organização | Monorepo pnpm | Separa o que o app vai reaproveitar |

Estrutura de pastas:

```
apps/web        site (React)
apps/server     servidor de tempo real (Node + Socket.io)
packages/engine motor do canvas (PixiJS), sem depender do React
packages/shared tipos, schemas Zod, permissões, fórmulas de dados
```

### Infra já criada

- **Supabase:** projeto criado. Data API ligada, "Grant API access to new tables automatically" **desligado**, "Enable RLS on new tables automatically" **ligado**. O servidor se conecta direto no PostgreSQL com a senha do banco.
- **Fly.io:** app `greg-vtt-server` criado na organização de slug `personal` ("Pedro Manoel (hyper)"). Ainda sem deploy.
- Primeiro deploy (Fase 0): `fly launch` na pasta `apps/server` usando o app existente, recusar banco de dados do Fly, `fly deploy`. Senhas e chaves via `fly secrets set`, nunca no `fly.toml`. O servidor deve escutar em `0.0.0.0` na `internal_port` do `fly.toml` (8080 por padrão).

---

## 5. Modelo de dados

Tudo gira em torno de **Item**: um registro genérico com tipo, posição e um campo de dados livre. Névoa, token e desenho usam a mesma sincronização.

| Entidade | Campos principais | Observação |
| --- | --- | --- |
| Usuário | id, nome, email | Só o mestre precisa de conta |
| Sala | id, nome, slug do link, dono, configurações, permissões por ferramenta, cena ativa | Uma sala por campanha |
| Membro da sala | sala, nome exibido, papel (mestre / jogador / TV), status (pendente / aceito / expulso), cor | Jogador convidado recebe um token de acesso salvo no navegador |
| Cena | id, sala, nome, grade (tipo, tamanho, unidade, cor), cor da névoa, ordem | Várias por sala |
| Item | id, cena, tipo, camada, x, y, rotação, escala, ordem, visível, travado, preso a (outro item), dono, dados (JSON), versão | Tipos: imagem, forma, caminho, linha, texto, rótulo, régua, névoa, parede, luz |
| Asset | id, dono, arquivo, largura, altura, tags, tipo (mapa / token / objeto) | Arquivo no storage, só o endereço no banco |
| Iniciativa | id, cena, ordem dos itens, turno atual, rodada | Só a ordem de turnos, sem vida nem condições |
| Rolagem | id, sala, autor, fórmula, resultados, oculta, data | Histórico da sessão |

---

## 6. Roadmap

Cada fase só termina quando passa no critério "pronto quando", testado numa sessão de verdade.

| Fase | Entregas | Pronto quando |
| --- | --- | --- |
| **0 · Fundação** | Monorepo, TypeScript, Git; site e servidor publicados online. Login do mestre no Supabase; tela de criar sala. | O site abre online e cria uma sala ligada ao servidor |
| **1 · Mesa em tempo real** | Canvas com zoom e arrastar, grade quadrada e hexagonal. Mapas, tokens e cenas sincronizados pelo servidor desde já. | Duas abas mostram a mesma alteração na hora |
| **2 · Multiplayer** | Link da sala, pedido de acesso, papéis Mestre e Jogador. Cursores, sincronizar visão, reconexão automática. | O grupo mexe junto sem travar nem perder dados |
| **3 · Ferramentas do mestre** | Névoa (polígono, pincel, retângulo), itens ocultos, permissões. Desenho, régua, ponteiro e texto no mapa. | O jogador não acha nada oculto, nem inspecionando a página |
| **4 · Dados e combate** | Rolador com fórmulas livres, rolagem oculta e histórico. Iniciativa compartilhada com o grupo. | Uma sessão inteira de KB roda sem precisar de outro VTT |
| **5 · Modo TV e polimento** | Modo TV, gerenciador de assets com tags, WebP no upload. Layout para celular, toque, atalhos de teclado, PWA básico. | A mesa presencial usa a TV e os celulares dos jogadores |
| **6 · Avançado** | Névoa dinâmica com paredes e luzes, visão por token. Clima e efeitos, prefabs de tokens, dados 3D. | O mestre não precisa mais cobrir salas na mão |

---

## 7. Riscos

| Risco | Como evitamos |
| --- | --- |
| Escopo grande demais | Fases curtas, cada uma testada numa sessão com o grupo antes de seguir |
| Jogador espiar itens ocultos pelo navegador | Servidor filtra por papel e não envia o que está escondido |
| Mapas pesados travando o celular | WebP e limite de resolução no upload; renderização em blocos só se precisar |
| Custo de hospedagem e armazenamento | Planos gratuitos, compressão de imagens, limite de espaço por sala |
| Conexão caindo no meio da sessão | Reconexão automática com ressincronização pela sequência |
| Licença do código do Owlbear 1.0 (não comercial) | Usar só como referência de ideias; código, nome e visual próprios |

---

## 8. Coisas para depois

**Preparar desde a Fase 0**

- Motor do canvas em pacote separado do React.
- Tipos, regras de permissão e fórmulas de dados num pacote compartilhado entre site, servidor e futuros apps.
- Servidor que fala só por WebSocket e HTTP, sem saber se o cliente é site ou app.
- Interface responsiva e com toque (arrastar, pinça para zoom) desde o início.

**O app, em ordem**

1. **PWA:** o site vira instalável no celular e no PC.
2. **App de celular (Android / iOS) com Capacitor:** reaproveita o site. Foco do jogador: dados, mover o próprio token, notificações de turno.
3. **App de PC com Tauri (ou Electron):** foco do mestre. Modo TV numa segunda tela, mapas no disco e jogo em rede local sem internet.
4. **Lojas:** Play Store e App Store, se fizer sentido.

**Outros extras**

- Sistema de extensões próprio, no estilo do SDK do Owlbear.
- Névoa e grade detectadas automaticamente por IA.
- Importar mapas de Dungeon Alchemist e do formato Universal VTT, com paredes e luzes.
- Trilha sonora e efeitos de som sincronizados.
- Voz e vídeo dentro da sala.
- Modelos de token prontos por sistema.
- Grade isométrica e mapas gigantes renderizados em blocos.
