# Intermediário para Google Chat

Esta integração é opcional. A prova funciona sem ela; o envio automático ao Chat depende dela ou de um endpoint equivalente já existente.

## Configuração

1. Crie um Cloudflare Worker e use `worker.mjs` como código do serviço, em formato de módulo.
2. Cadastre a variável `ALLOWED_ORIGINS` com a origem da prova: protocolo e domínio, sem caminho. Exemplo de formato: `https://SEU-USUARIO.github.io`. Se usar mais de um domínio, separe as origens por vírgula.
3. Cadastre **como secret** a variável `CHAT_WEBHOOK_URL`, contendo a URL do webhook do espaço correto do Google Chat.
4. Publique o Worker e copie a URL pública informada pelo serviço para `resultWebhookUrl` em `config.js`.
5. Publique o site e confira um envio autorizado.

O arquivo `wrangler.toml` também permite trabalhar com a ferramenta de implantação da Cloudflare. Ajuste a origem antes de publicar. Não foi incluída nenhuma credencial real.

## Fluxo

O site envia identificação e resultado ao Worker. O Worker valida o formato, monta a mensagem e envia ao Google Chat. Só retorna sucesso quando o Google Chat responde com sucesso. Caso haja falha, o HTML preserva a nota e oferece reenvio e download do comprovante.

Para deduplicação persistente, vincule um namespace KV ao Worker com o nome `EXAM_RESULTS`. Com essa vinculação, a mesma tentativa já enviada não gera outro envio em reexecuções sequenciais. A chave expira em sete dias. Sem KV, a prova evita reenvios normais no navegador, mas o endpoint não garante deduplicação entre requisições. KV não garante exclusão mútua entre solicitações exatamente simultâneas.

## O que este endpoint valida

Origem permitida, método, tamanho, identificação, identificador da prova, número de questões, faixa de acertos, nota e consistência de status. Não aceita um campo `text` arbitrário para publicar: reconstrói a mensagem a partir dos campos esperados.

A restrição de origem/CORS não é autenticação. O endpoint não torna a correção do HTML inviolável: os valores ainda são calculados no navegador. Para autenticar participantes e validar tentativas de forma central, é necessário um sistema com sessões e correção no servidor.

## Formato recebido

O `index.html` já envia o contrato esperado: `examId`, `attemptId`, `user`, `result` e `timestamps`. A mensagem inclui nome, e-mail, squad, nota, acertos, status e, se houver, motivo de desclassificação. Não encaminha as respostas individuais nem aceita alterar o destino pelo payload.
