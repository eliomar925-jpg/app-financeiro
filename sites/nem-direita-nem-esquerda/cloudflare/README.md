# Prévia do Brasil em Dados no Cloudflare Workers

Esta configuração usa os arquivos públicos do portal e as cinco funções de indicadores existentes. Execute os comandos de dentro deste diretório, com Node.js 22 ou superior.

```sh
npx --yes wrangler@4.173.1 dev --local
```

Para preparar a prévia remota, use a conta Cloudflare do projeto, confira que Workers Free está selecionado e faça o deploy pelo Wrangler. A configuração inicial publica somente no subdomínio `workers.dev`.

```sh
npx --yes wrangler@4.173.1 deploy
```

Na prévia, abra a capa, a página de privacidade e o `ads.txt`. Compare o IPCA mensal e em 12 meses, o desemprego nacional e da Bahia, o perfil de Salvador e os indicadores do Banco Central com a versão pública, observando a referência de cada fonte. Confira também o Siconfi e o `/api/health`.

Com a prévia validada, conecte o domínio atual ao Worker e verifique HTTPS e o redirecionamento da raiz para `www`. Confira novamente o `ads.txt`, os endereços canônicos e as APIs no domínio público antes de desativar a hospedagem anterior.
