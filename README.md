# Finora • MVP pessoal
## Teste no Windows
Instale Node.js 24 e abra o PowerShell na pasta extraída que contém package.json.

    npm.cmd ci
    npm.cmd run dev

Abra http://localhost:3000. Sem as duas variáveis públicas a aplicação usa dados fictícios em memória. Recarregar apaga as alterações. Finora.html é uma demonstração independente e nunca se conecta à conta.

## Ativar contas
1. Entre em https://supabase.com/dashboard e crie um projeto vazio Free. Guarde a senha do banco em local seguro.
2. No projeto Finora existente, pule esta etapa. Em uma base nova, abra SQL Editor, crie uma consulta, cole schema.sql e execute uma única vez.
3. No painel Connect copie a URL e a chave publicável. Copie .env.example para .env.local e preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_KEY. Nunca use service_role ou chave secreta. Reinicie o servidor.
4. Em Authentication configure o login por e-mail e a URL do site para http://localhost:3000 durante o teste. Crie uma conta e confirme pelo e-mail.

## Publicar para uso pessoal na Vercel
Na pasta do projeto, execute npm.cmd run build e depois npx.cmd vercel login. Conclua a autenticação no navegador.
Execute npx.cmd vercel link, escolha a conta pessoal, crie um projeto novo e aceite a raiz atual e Next.js.
Em https://vercel.com/dashboard abra o projeto e em Settings → Environment Variables adicione as mesmas duas variáveis para Production. Execute npx.cmd vercel --prod. Copie a URL HTTPS gerada para Authentication → URL Configuration → Site URL no Supabase. Se mudar variáveis faça outro deploy.
Alternativamente envie os arquivos para um repositório privado do GitHub sem .env.local, node_modules ou .next e importe em https://vercel.com/new configurando as variáveis antes de publicar.
Confirme os limites em https://vercel.com/docs/plans/hobby antes de usar. Hobby é pessoal e não comercial.

## Verificação
Sem variáveis e com o servidor ativo na porta 3000, instale os testes com python -m pip install playwright e python -m playwright install chromium. Execute npm.cmd test.
Na nuvem use dados fictícios. Crie dois usuários em perfis de navegador separados. Cadastre uma conta no primeiro e recarregue para verificar persistência. Confirme que o segundo começa vazio e que cada um continua vendo apenas os próprios registros. Valide as políticas no banco antes de inserir dados reais.

## Escopo
Cada usuário tem um documento JSONB com controle de revisão. Alterações concorrentes podem exigir recarregar e refazer a última edição. O histórico inteiro é carregado a cada sessão. Arquitetura para pequenos volumes. Saldos iniciais antecedem todo o histórico. A posição mensal inclui efetivados até o fim do mês selecionado. Marque itens futuros como pendentes. Clique nas linhas para editar ou excluir. A meta acompanha uma conta inteira. CSV exporta a lista filtrada mesmo com os valores ocultos.
Sem cartões, assinaturas, orçamentos, recuperação de senha ou gestão administrativa nesta versão. Não houve validação remota de autenticação ou RLS.
