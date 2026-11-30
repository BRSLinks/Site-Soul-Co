# Soul & Co. Home & Living

## Hospedagem na Cloudflare

Site publicado: https://site-soul-co.soul-co-home-living.workers.dev

O Worker `site-soul-co` usa o D1 existente `soul-co-catalogo`. Imagens, fontes,
JavaScript e CSS são publicados como Workers Static Assets. A configuração está
em `cloudflare.config.ts`; o build original para Sites continua disponível.

Requer Node.js 22.15 ou mais recente. Para publicar manualmente:

```sh
npm ci
npx cf auth login
npm run deploy
```

`npm run build:cloudflare` gera e valida `.cloudflare/output`. A implantação usa
`cf deploy --prebuilt --mode production`. O banco existente não precisa ser reinicializado.
Em um banco novo, aplique `drizzle/0000_soul.sql` antes do primeiro acesso.

Na Cloudflare, a autenticação original do ChatGPT é desativada: cabeçalhos
enviados pelo visitante não concedem acesso ao Studio. O painel precisa de
autenticação própria configurada antes de ser usado. O código também suporta
Supabase (veja abaixo), mas ativá-lo troca a fonte de dados e exige migração.
Uploads novos exigem R2 ou o armazenamento Supabase; R2 ainda não está ativado.
O envio de commits ao GitHub não dispara publicação automática nesta configuração.

React, TypeScript e Tailwind, com renderização dos metadados no servidor. O ambiente Sites usa D1, R2 e identidade da plataforma. O convite de ativação vincula uma única conta autenticada ao Soul Studio. Depois de ativar, acesse /admin com a mesma conta.

## Supabase

Em um projeto Supabase novo, execute supabase/001_soul.sql no SQL Editor. Crie o administrador em Authentication e insira seu UUID em public.admin_users. Configure SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY no ambiente do servidor e implante a versão. O modo Supabase utiliza Database, Auth e o bucket privado soul-media. A sessão administrativa expira conforme a política de tokens do projeto. Conteúdo e métricas já criados em D1 precisam ser migrados antes de trocar de banco. Nenhuma chave de serviço é necessária.

## Operação

Edite Coleções no Studio para informar os links reais das vitrines. Galerias e produtos herdam o destino da coleção. Sem URL, a página inicial oferece acesso ao editorial local. Configure Instagram, consentimento e IDs de marketing antes da campanha. A área de privacidade e o rodapé permitem autorizar ou revogar a medição. Os indicadores contam navegadores que deram consentimento. A CTR é a razão entre cliques e visualizações no período.

## Build

npm ci
npm run build
