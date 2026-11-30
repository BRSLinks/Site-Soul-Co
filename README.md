# Soul & Co. Home & Living

React, TypeScript e Tailwind, com renderização dos metadados no servidor. O ambiente Sites usa D1, R2 e identidade da plataforma. O convite de ativação vincula uma única conta autenticada ao Soul Studio. Depois de ativar, acesse /admin com a mesma conta.

## Supabase

Em um projeto Supabase novo, execute supabase/001_soul.sql no SQL Editor. Crie o administrador em Authentication e insira seu UUID em public.admin_users. Configure SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY no ambiente do servidor e implante a versão. O modo Supabase utiliza Database, Auth e o bucket privado soul-media. A sessão administrativa expira conforme a política de tokens do projeto. Conteúdo e métricas já criados em D1 precisam ser migrados antes de trocar de banco. Nenhuma chave de serviço é necessária.

## Operação

Edite Coleções no Studio para informar os links reais das vitrines. Galerias e produtos herdam o destino da coleção. Sem URL, a página inicial oferece acesso ao editorial local. Configure Instagram, consentimento e IDs de marketing antes da campanha. A área de privacidade e o rodapé permitem autorizar ou revogar a medição. Os indicadores contam navegadores que deram consentimento. A CTR é a razão entre cliques e visualizações no período.

## Build

npm ci
npm run build
