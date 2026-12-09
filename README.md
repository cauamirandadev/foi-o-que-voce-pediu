# Foi o Que Você Pediu

Um jogo web estático em português do Brasil (HTML, CSS e JavaScript puro) sobre precisão na comunicação com agentes literais. Em cada fase, o jogador investiga a cena, cruza pistas e monta uma sequência de comandos para observar o que o robô executa passo a passo.

---

## Objetivo do jogo

Cumprir todos os critérios de sucesso de cada missão formulando ordens corretas e completas, evitando efeitos colaterais e ambiguidades. Quando algo dá errado, o jogo preserva a instrução montada para que o jogador ajuste a ordem, reordene passos ou desfaça trechos e tente novamente.

---

## Como abrir o `index.html`

O projeto funciona de forma totalmente local, sem dependências externas, login, rede ou APIs:

1. Abra a pasta do projeto e dê um duplo clique em **`index.html`** para carregá-lo diretamente no navegador; **ou**
2. Sirva a pasta com um servidor estático local (por exemplo, `python -m http.server 8000` ou `npx serve .`) e acesse o endereço correspondente no navegador.

---

## Como investigar pistas, montar e executar uma instrução

Depois do carregamento, pressione uma tecla ou toque para abrir a animação de entrada. Use **Pular abertura** para ir direto ao menu. **Jogar** abre o tutorial e **Como jogar** explica os controles e o placar. Na partida, o botão **Menu** permite voltar e depois continuar da mesma fase.

No tutorial, inspecione o interruptor, adicione **Ligar a luz** e execute a ordem. Escolha **Começar a Fase 1** para iniciar as três missões. O botão **Jogar novamente** retorna ao tutorial.

1. **Investigar a cena:** clique nos pontos interativos sobre o cenário (ou nos botões da barra de pistas logo abaixo da cena, disponíveis também em telas estreitas como 360 px) para ler propriedades dos objetos, personagens e limites.
2. **Montar a ordem:** na coluna de **Comandos**, adicione os passos desejados. A prévia em **Ordem montada** exibe os passos numerados.
   - Nas fases 1 e 2, você pode **reordenar** passos (`↑` e `↓`), **remover** itens (`×`) ou **Limpar** a lista.
   - Na fase 3, você monta um itinerário conectado a partir do ponto atual (clicando nos botões ou diretamente nos trechos do mapa) e pode usar **Desfazer último**, **×** ou **Limpar**.
3. **Execute e ajuste.** Clique em **Executar ordem** e consulte o que o robô fez. Se houver uma falha, use **Ajustar e tentar novamente** para editar sua ordem. Ao vencer, use **Próxima fase** para continuar.

---

## O que cada fase ensina sobre engenharia de prompt

| Fase | Mecânica principal | Lição de engenharia de prompt |
| :--- | :--- | :--- |
| **Fase 1 — A Festa · Ordem dos Passos** | Apagar a vela mantendo o bolo seco e sem confete, usando 1 ou 2 passos em sequência (`Retire o enfeite`, `Cubra a vela com a cúpula`, `Sopre a vela`, `Jogue água`). | **Sequenciamento e pré-condições:** a ordem dos passos importa. Uma ação segura (`Cubra a vela com a cúpula`) falha se o bloqueio físico (`enfeite` na moldura) não for removido antes, enquanto ações apressadas (`Sopre a vela`, `Jogue água`) causam efeitos colaterais no bolo. |
| **Fase 2 — O Convite Errado · Cruzamento de Pistas** | Inspecionar os quatro fantasmas (`Bruma`, `Lume`, `Eco`, `Névoa`) e cruzar pistas da lista de convidados (cartola), do bilhete (broche de lua) e da placa de ensaio (silêncio), escolhendo destinatário e modo (`bandeja` ou `sineta`). | **Cruzamento de contexto e restrições múltiplas:** nenhuma pista isolada resolve o problema; é necessário combinar todos os requisitos (quem recebe e como a ação ocorre sem gerar ruído). |
| **Fase 3 — O Sorvete em Trânsito · Planejamento de Rota** | Traçar uma rota direcionada até a `Mesa` respeitando os limites de até **7 minutos** e até **3 pontos de calor acumulado**, com opção de `Pegar gelo` uma vez na `Despensa` (+1 min, absorve os próximos 3 pontos de calor). | **Restrições quantitativas e trade-offs:** instruções precisam considerar custos acumulados e recursos intermediários, não apenas o caminho aparentemente mais curto ou mais frio isoladamente. |

---

Na fase final, passar de 7 minutos reprova a entrega por atraso. O sorvete só derrete se passar de 3 pontos de calor.

Na Festa, o confete começa na mesa junto ao prato. Soprar a vela faz os papéis voarem para a cobertura. A pista **Confete solto** marca o grupo de papéis antes do sopro.

## Placar e recorde

Cada fase concluída vale até **1.000 pontos**. Uma tentativa que falha reduz o prêmio daquela fase em **150 pontos**, até o mínimo de **250**. O máximo de uma partida é **3.000 pontos** e a contagem começa na Fase 1. O recorde fica no armazenamento local do navegador.

## Direção de arte e fundos locais

A cena principal ocupa uma moldura escura discreta em proporção **3:2** com textos em marfim, título serifado e ação principal em âmbar quente, utilizando três fundos artesanais locais de `1536 × 1024` na pasta `assets-v2/`:

- `assets-v2/festa.webp` — cenário da Fase 1 (**A Festa**), com camadas em SVG para bolo, vela, enfeite removível na moldura, cúpula, água e confete.
- `assets-v2/convite.webp` — cenário da Fase 2 (**O Convite Errado**), com os quatro fantasmas alinhados aos círculos de luz, pistas nos objetos de cena e efeito visual de entrega/ruído.
- `assets-v2/sorvete.webp` — cenário da Fase 3 (**O Sorvete em Trânsito**), com mapa direcionado sobre a planta dos ambientes, custos por trecho e movimento do robô com telemetria de posição, tempo, calor e saldo de gelo.

O palco, o close de abertura e o recorte do robô ficam em `assets-abertura/`. As imagens foram geradas com ImageGen. A página compõe as imagens em camadas e anima o close, a entrada do personagem e as partículas com CSS. Fraunces e Barlow Condensed são fontes locais acompanhadas das suas licenças OFL.

As referências de carregamento e menu foram [Biolab Disaster](https://playbiolab.com/) e [Pirates Love Daisies](https://pirateslovedaisies.com/).

---

## Arquitetura em JavaScript e autoria

- **Regras em JavaScript (`game.js`):** o jogo reutiliza a estrutura `LEVELS` e `LEVEL_ORDER` com o controlador `createGameController`, representando instruções como listas ordenadas (`state.steps`) e simulando cada tentativa passo a passo a partir do estado inicial (incluindo o cálculo de custos de rota, proteção de gelo e parada no primeiro limite excedido na Fase 3).
- **Desenvolvimento.** A implementação inicial e a revisão das três fases foram feitas no **Google Antigravity**. Após o limite de uso do modelo, o tutorial, a abertura, o menu, o placar e os testes no navegador continuaram no **ChatGPT (Codex)**.
