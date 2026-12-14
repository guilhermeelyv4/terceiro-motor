# Publicação

## Repositório novo

1. Copie os arquivos desta pasta para o repositório, mantendo `index.html` e `config.js` juntos.
2. Ative a hospedagem estática para a pasta que contém `index.html`.
3. No GitHub Pages, selecione a branch de publicação e a raiz (`/`) como origem, se estiver usando publicação por branch.
4. Use o endereço que o próprio serviço informar após concluir a publicação.

Não precisa executar `npm install` ou qualquer build. Este pacote não publica nada automaticamente.

## Adicionar ao mesmo site da prova de nivelamento

Crie uma pasta `terceiro-motor` no repositório do site existente e coloque nela os arquivos deste pacote. Preserve a pasta e os arquivos da prova anterior.

```text
repositorio-do-site/
├── nivelamentogt/       # Prova anterior
└── terceiro-motor/
    ├── index.html
    ├── config.js
    └── ...
```

O novo endereço será a rota `terceiro-motor/` dentro do domínio publicado pelo seu serviço. O script usa caminho relativo, compatível com raiz e subpastas.

Se a hospedagem já estiver ligada ao repositório, use o processo de publicação que ele já utiliza. Não substitua configurações existentes do site por configurações de um repositório novo.

## Chat

O HTML não inclui uma chave secreta. Se houver um intermediário já configurado na operação, copie apenas a URL pública desse intermediário para `config.js`.

Caso contrário, siga `integracoes/google-chat/README.md` para configurar o endpoint incluído. Publicar em GitHub Pages não executa o Worker: ele é uma integração separada e opcional.

## Arquivos privados

O pacote foi preparado com os arquivos necessários ao site e à integração opcional. Os PDFs das aulas, o gabarito comentado, o banco JSON do aplicador, credenciais e resultados reais não foram copiados.
