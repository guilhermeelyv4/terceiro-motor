# Prova de Nivelamento — Terceiro Motor

Site estático pronto para publicação. A prova contém 30 questões sobre as aulas 02 a 22, com aprovação em **24 acertos (80 pontos)**.

## O que está incluído

- Identificação por nome, e-mail e squad; aceite das regras antes do início.
- Uma questão por tela, navegação e progresso.
- Resultado imediato e comprovante para download.
- Layout de Terceiro Motor e ilustração animada do Odair: comemoração na aprovação e reação triste na reprovação.
- Encerramento com nota zero ao detectar troca de aba, perda de foco ou reabertura de uma tentativa iniciada.
- Bloqueio de ações de copiar, colar, menu de contexto e alguns atalhos durante a prova.
- Integração configurável para envio de aprovados, reprovados e desclassificados ao Google Chat.

## Estrutura

```text
terceiro-motor-github/
├── index.html                      # Prova completa; imagens e estilos embutidos
├── config.js                       # Configuração pública do endpoint de chat
├── README.md
├── .gitignore
├── .nojekyll
├── PUBLICACAO.md                    # Publicação em raiz ou subpasta
└── integracoes/
    └── google-chat/
        ├── README.md               # Configuração opcional do intermediário
        ├── worker.mjs              # Endpoint para Cloudflare Workers
        ├── wrangler.toml
        └── .dev.vars.example       # Apenas exemplo; sem chave real
```

Não é necessário instalar dependências nem gerar um build para publicar a prova. Não há fontes, imagens ou scripts visuais carregados de serviços externos. O único script local adicional é `config.js`.

## Publicar

Envie o conteúdo desta pasta para o repositório. Configure sua hospedagem estática para servir a pasta que contém `index.html`. No GitHub Pages, essa pode ser a raiz da branch de publicação. Se for adicionar ao site atual, use uma subpasta, conforme [PUBLICACAO.md](PUBLICACAO.md).

Publicar os arquivos no Git, por si só, não ativa hospedagem. A publicação do site precisa estar habilitada no serviço escolhido.

## Ativar o Google Chat

O envio está **desativado até configurar um endpoint**. Há um intermediário opcional completo em [integracoes/google-chat](integracoes/google-chat/README.md).

Depois de publicar esse intermediário, edite somente `config.js`:

```js
window.TERCEIRO_MOTOR_CONFIG = Object.freeze({
  resultWebhookUrl: "https://ENDERECO-DO-SEU-ENDPOINT"
});
```

Se já existir um intermediário, use a URL dele. Deve aceitar `POST` com JSON, publicar o resultado e responder com HTTP `2xx` somente após sucesso. Para domínios diferentes, precisa habilitar CORS para a origem do site da prova. O arquivo `worker.mjs` incluído atende a esse contrato.

**A URL secreta do webhook do Google Chat fica no servidor do intermediário.** Não a coloque no HTML, no `config.js` nem em arquivo versionado.

## Aplicação e limites

A nota é calculada no navegador. Por ser um site estático, as respostas corretas também estão no JavaScript do HTML. Esta pasta não contém gabaritos comentados ou PDFs do aplicador, mas isso não torna a chave do código inacessível.

O anticola reage a eventos do navegador; não detecta IA, outro dispositivo ou toda forma de consulta. Notificações, janelas externas e recursos de acessibilidade podem causar perda de foco. Oriente os participantes sobre a regra antes de iniciar e permita revisão pelo aplicador quando houver incidente.

O estado da tentativa fica no armazenamento local do navegador. Uma tentativa iniciada não é reiniciada por uma atualização normal da página; se ela for reaberta, recebe nota zero. Um resultado concluído é recuperado. Isso não é autenticação nem controle central de tentativas. Use um perfil de navegador por participante. Para liberar uma nova aplicação no mesmo dispositivo, o aplicador deve limpar os dados desse site.

O comprovante contém identificação e nota. Com o chat configurado, nome, e-mail, squad, nota, status, motivo de desclassificação e identificador da tentativa são enviados ao destino configurado. Sem o endpoint, não há envio automático dessas informações.

## Conferência antes de aplicar

1. Abra o endereço publicado e confirme que `config.js` carrega.
2. Confira identificação, termo e primeira questão.
3. Se usar o chat, configure o intermediário e confira um envio autorizado no destino correto.
4. Teste troca de aba em uma tentativa de conferência antes de entregar o endereço aos participantes.

O pacote foi conferido localmente em navegador: corte em 23/24/30 acertos, apresentação do resultado, animações, celular, eventos de anticola, persistência e contrato de envio com endpoint simulado. Nenhuma mensagem de teste foi enviada ao Google Chat real.
