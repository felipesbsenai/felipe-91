# Vitrine Viva IA

## Produto

Vitrine Viva IA é uma aplicação didática de marketing digital para alunos iniciantes. O exemplo fictício é o Café Ipê, que vende fatias de bolo de fubá por R$ 12 até domingo enquanto houver disponibilidade.

A aplicação gera textos de campanha, uma imagem e uma prévia de landing page. Tudo apresentado deve deixar claro que é uma oferta fictícia.

## Arquitetura

- Frontend simples em `public/`, usando apenas HTML, CSS e JavaScript.
- Cloudflare Pages Functions em `functions/`, na raiz do projeto.
- Texto: `POST /api/generate-text`.
- Imagem: `POST /api/generate-image`.
- Workers AI acessado somente pelas Functions por `context.env.AI`.
- Modelo de texto configurado por `TEXT_MODEL`.
- Modelo de imagem configurado por `IMAGE_MODEL`.
- Nenhum framework frontend ou processo de build é necessário.

## Segurança

- Não coloque credenciais, API keys ou tokens no navegador.
- Não exponha `TEXT_MODEL`, `IMAGE_MODEL` ou bindings secretos no frontend.
- Valide entrada nas Functions e mantenha limites razoáveis de tamanho.
- Não envie dados pessoais desnecessários aos modelos.
- O CTA só pode demonstrar a prévia e nunca abrir contato externo.

## Limites do produto

- Não publicar ou agendar conteúdo em redes sociais.
- Não abrir WhatsApp, telefone, endereço, e-mail ou perfil de rede social.
- Não adicionar Instagram, D1, R2, login, pagamento ou novas integrações nesta primeira versão.

## Modelos

Não invente IDs nem formatos de entrada e saída. Antes de implementar as chamadas finais, confirme na documentação oficial atual do Cloudflare:

- O modelo de texto escolhido e seu formato.
- O modelo de imagem escolhido e seu formato.
- Os formatos de resposta e download da imagem.
- A sintaxe atual de testes locais com binding `AI`.
