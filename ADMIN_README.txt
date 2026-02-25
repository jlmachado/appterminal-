⚠️ IMPORTANTE (LEIA)
Este painel administrativo foi criado para USO EDUCACIONAL / DEMO com CRÉDITOS VIRTUAIS.
Ele NÃO implementa depósitos/saques em dinheiro real, Pix, gateways de pagamento, nem operação de jogo de azar real.

O painel coleta métricas de jogadas (apostas e ganhos) e lista usuários (Firebase Auth),
além de registrar "depósitos" e "saques" como EVENTOS SIMULADOS (top-up e cashout fictício) para testes.

Como usar (Firebase):
1) Hospede/rode o projeto no Firebase Hosting.
2) Crie o Firebase project e ative:
   - Authentication (Email/Password)
   - Firestore Database
3) Preencha suas credenciais em:
   - /firebase-config.js (jogo)
   - /admin/firebase-config.js (admin)
4) Crie um usuário admin e adicione no Firestore:
   collection: admins
   docId: <UID do usuário>
   fields: { role: "admin" }

Acesse:
- Jogo: /
- Admin: /admin/


NOVO: Login por TERMINAL
- Usuário entra em /login.html usando terminal+senha.
- Admin entra em /admin/ usando terminal+senha.


V2:
- Jogo: botões de aposta R$1/R$2/R$5/R$10 (salva no localStorage).
- Admin: filtro por data em Eventos + exportação CSV (eventos e usuários).
