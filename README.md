# Finora • Uso pessoal

Acesso exclusivo ao titular, sem demonstração ou inscrições públicas. Login e recuperação por e-mail.

Para desenvolver com Node 24, use npm ci, configure .env.local conforme .env.example e execute npm run dev. Sem configuração o aplicativo permanece fechado.

Em um NOVO projeto Supabase, crie e confirme a conta do titular pelo painel, desative novos cadastros e acesso anônimo, configure a URL de produção e execute schema.sql e single-owner.sql nessa ordem. Ambos já estão aplicados no projeto atual. A política depende do identificador da conta. Não exclua a conta do titular.

Para executar npm test instale Python, Playwright e Chromium. Inicie antes a aplicação local de teste na porta 3000 com NEXT_PUBLIC_SUPABASE_URL=https://test.supabase.co e NEXT_PUBLIC_SUPABASE_KEY=sb_publishable_mock. Os testes simulam as respostas sem credenciais reais. Para produção use a URL e a chave publicável reais na Vercel e faça o build separado.
