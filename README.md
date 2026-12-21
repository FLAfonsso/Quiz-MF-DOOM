# 🎭 Quiz MF DOOM

Quiz interativo sobre o rapper MF DOOM: 10 perguntas sobre vida, discografia
e alter egos, com explicação a cada resposta.

**[▶ Jogar agora](https://SEU-USUARIO.github.io/quiz-mfdoom/)**

![Demonstração do quiz](docs/demo.gif)

## Funcionalidades

- Perguntas e alternativas embaralhadas a cada partida
- Feedback imediato com explicação da resposta
- Barra de progresso e pontuação em tempo real
- Recorde salvo no navegador (`localStorage`)
- Acessível: navegação por teclado (teclas 1 a 4 e Enter), foco gerenciado,
  suporte a leitor de tela e indicação de certo/errado que não depende só de cor
- Layout responsivo e respeito a `prefers-reduced-motion`

## Tecnologias

HTML, CSS e JavaScript puro (classes ES6), sem bibliotecas.

## Decisões técnicas

- **Embaralhamento Fisher-Yates**, em vez de `sort(() => Math.random() - 0.5)`,
  que produz resultado enviesado.
- **Resposta correta comparada por texto**, não por índice, para o
  embaralhamento não quebrar a correção.
- **Dados separados da lógica** (`questions.js`), para adicionar perguntas
  sem mexer no código.
- **Event delegation** para as alternativas: um único listener.

## Rodando localmente

```bash
git clone https://github.com/SEU-USUARIO/quiz-mfdoom.git
```

Abra o `index.html` no navegador. Não há dependências nem build.

## Aviso

Projeto de fã, feito para estudo. Sem vínculo com o artista ou gravadoras.
