# AuxCorretor Frontend

Interface web do projeto **AuxCorretor**, construída com React, Vite e Lucide.

## Desenvolvimento

```bash
npm install
npm run dev
```

A aplicação fica disponível em `http://localhost:3000` (origem permitida pelo CORS do backend atual).

## Configuração da API

Copie o arquivo de exemplo, informe a URL do backend e o `clientId` OAuth registrado nele:

```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:8080
VITE_OAUTH_CLIENT_ID=seu-client-id
VITE_OAUTH_REDIRECT_URI=http://localhost:3000/oauth/callback
VITE_OAUTH_SCOPE=openid
```

O cliente OAuth precisa estar registrado no backend com o redirect URI acima e um escopo compatível. O login usa Authorization Code + PKCE, conforme a configuração atual do servidor; este repositório não altera nem cria configurações no backend.

Como o backend exige permissão `ROLE_ADMIN` para `POST /auth/clients`, um administrador precisa cadastrar o client antes do primeiro login. Use um `clientId` exclusivo, `redirectUri` igual a `http://localhost:3000/oauth/callback`, segredo vazio (cliente público) e o escopo aceito pelo ambiente. Depois configure o mesmo `clientId` e escopo neste `.env`.

## Funcionalidades implementadas

- Cadastro público de corretor individual e login via OAuth2.
- Painel com totais, próximos compromissos e clientes recentes obtidos pela API.
- Listagem, cadastro, edição, inativação e reativação de clientes e imóveis.
- Gestão de atendimentos, corretores e visitas (incluindo histórico de visitas).
- Envio de convites usando o endpoint de criação existente.

As operações protegidas dependem de credenciais/permissões válidas no backend. A API atual não oferece listagem de convites nem alguns cadastros administrativos; essas operações não são simuladas no frontend.

Para produção, a origem do site também precisa estar liberada no CORS do backend. O backend atual permite somente `http://localhost:3000`; sem uma origem de produção já permitida, o navegador bloqueará chamadas da API — este frontend não altera essa política.
Frontend do AuxCorretor, criado com React e Vite
