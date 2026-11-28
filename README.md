# Vitrine Viva IA

Aplicação didática em português para uma aula prática de marketing digital. O exemplo fictício é o Café Ipê, com fatias de bolo de fubá por R$ 12 válidas até domingo enquanto houver disponibilidade.

## Estrutura

- `public/`: HTML, CSS e JavaScript do site.
- `functions/api/generate-text.js`: endpoint de geração de textos.
- `functions/api/generate-image.js`: endpoint de geração de imagem.
- `.dev.vars.example`: exemplo das variáveis locais.

Não existem D1, R2, login, pagamento ou integração com Instagram nesta primeira versão.

## Instalação

```powershell
npm install
```

## Desenvolvimento local

1. Copie `.dev.vars.example` para `.dev.vars`.
2. Defina `TEXT_MODEL` e `IMAGE_MODEL` com os IDs escolhidos.
3. Execute:

```powershell
npm run dev
```

Não coloque credenciais ou tokens no navegador. O binding `AI` deve ser configurado no ambiente do Wrangler e no painel do Cloudflare Pages.

## Teste manual

- Abra a página local.
- Informe o público-alvo e escolha o tom.
- Clique em “Gerar campanha”.
- Confirme as mensagens dos endpoints.
- Teste copiar os textos.
- Teste o CTA demonstrativo.

## Importante sobre modelos

Os IDs e formatos dos modelos não estão inventados nesta estrutura inicial. Antes da implementação completa, consulte a documentação oficial atual do Cloudflare para confirmar:

- ID e formato de entrada e saída do modelo de texto.
- ID e formato de entrada e saída do modelo de imagem.
- Sintaxe atual do binding `AI` no Wrangler.

## Cloudflare Pages

Configure no painel:

- Pasta de saída: `public`.
- Comando de build: vazio.
- Binding: `AI`.
- Variável de ambiente: `TEXT_MODEL`.
- Variável de ambiente: `IMAGE_MODEL`.
