document.addEventListener("DOMContentLoaded", () => {

    // ========================================================================
    // ⚙️ PAINEL DE CONTROLE (AJUSTE TUDO AQUI)
    // ========================================================================
    const CONFIG = {
        // 🔊 VOLUMES DOS ÁUDIOS (0.0 a 1.0)
        volumes: {
            tema: 0.1,          // Música de fundo (Bem baixinho)
            magia: 0.5,         // Efeitos gerais de magia
            abrir_carta: 0.6,   // Som de abrir o envelope
            mapa: 0.8,          // Som de abrir o mapa
            pomo_voando: 0.3,   // Zumbido do pomo
            pomo_fuga: 0.5,     // Som rápido quando ele foge
            papel: 0.4,         // Som de passar mouse nas opções
            chapeu_fala: 1.0,   // Voz do chapéu (Alto e claro)
            destrancar: 1.0     // Som final do Alohomora
        },

        // 🎮 JOGO DO POMO
        jogo: {
            quantas_vezes_foge: 3  // Quantas vezes o pomo foge antes de deixar clicar
        },

        // 🎩 CHAPÉU SELETOR - TEMPOS DAS LEGENDAS (DECISÃO FINAL)
        // Ajuste os milissegundos (ms) para sincronizar com o áudio final
        tempos_chapeu: {
            legenda_1: 500,    // "Hum... É bastante inteligente"
            legenda_2: 5000,   // "Você consegue refletir com clareza..."
            legenda_3: 11000,  // "É muito sagaz..."
            legenda_4: 13000,  // "E aprende rápido!"
            legenda_5: 17000,  // "Talvez o melhor seja..."
            revelacao: 21000   // Hora exata de gritar a casa (CORVINAL!)
        },

        // 💬 REAÇÕES DO CHAPÉU (DURANTE O QUIZ)
        // Texto + Tempo que o balão fica na tela
        reacoes_quiz: [
            { texto: "Hum...", duracao: 1600 },
            { texto: "Muito bem", duracao: 2300 },
            { texto: "Certo", duracao: 1800 },
            { texto: "Hum... Difícil, muito difícil", duracao: 4700 }
        ]
    };
    // ========================================================================


    // --- SELETORES GERAIS ---
    const envelope = document.getElementById('id-envelope');
    const btnIniciar = document.getElementById('botao-iniciar');
    const telaInicial = document.getElementById('tela-inicial');
    const btnMapa = document.getElementById('botao-mapa');
    const btnVarinha = document.getElementById('botao-varinha');
    const camadaMapa = document.getElementById('camada-mapa');
    const areaBotoes = document.getElementById('area-botoes');
    const btnContinuar = document.getElementById('botao-continuar');

    // Carta
    const areaTextoMagico = document.getElementById('texto-magico');
    const assinatura = document.getElementById('assinatura-carta');
    const cartaInterna = document.querySelector('.carta');

    let textoJaDigitado = false;

    // --- CARREGAMENTO DE ÁUDIOS ---
    const audioMagia = new Audio('./src/sons/magia.mp3');
    const audioAbrir = new Audio('./src/sons/abrir.mp3');
    const audioMapa = new Audio('./src/sons/mapa.mp3');
    const audioTema = new Audio('./src/sons/tema.mp3');
    const audioDestrancar = new Audio('./src/sons/destrancar.mp3');
    const audioChapeuFinal = new Audio('./src/sons/chapeu-final.mp3');

    // Listas de sons aleatórios
    const listaSonsPomo = ['./src/sons/pomo1.mp3', './src/sons/pomo2.mp3'];
    const listaSonsPapel = ['./src/sons/papel1.mp3', './src/sons/papel2.mp3', './src/sons/papel3.mp3'];

    // Sons das reações do quiz (mapeados com o CONFIG)
    const listaAudiosReacoes = [
        './src/sons/chapeu1.mp3',
        './src/sons/chapeu2.mp3',
        './src/sons/chapeu3.mp3',
        './src/sons/chapeu4.mp3'
    ];

    // Aplicando Volumes do CONFIG
    audioTema.loop = true;
    audioTema.volume = CONFIG.volumes.tema;
    audioMagia.volume = CONFIG.volumes.magia;
    audioAbrir.volume = CONFIG.volumes.abrir_carta;
    audioMapa.volume = CONFIG.volumes.mapa;
    audioDestrancar.volume = CONFIG.volumes.destrancar;
    audioChapeuFinal.volume = CONFIG.volumes.chapeu_fala;

    let intervaloBrilho;
    let timeoutsSom = [];
    const sonsHQ = ["CLACK!", "TIC!", "TAP!", "BAM!", "POW!"];
    const cores = ["vermelho", "amarelo", "laranja", "branco"];

    // --- FUNÇÕES AUXILIARES ---

    function tocarSomPapel() {
        const i = Math.floor(Math.random() * listaSonsPapel.length);
        const audio = new Audio(listaSonsPapel[i]);
        audio.volume = CONFIG.volumes.papel;
        audio.play().catch(e => { });
    }

    // --- EFEITOS VISUAIS ---
    document.addEventListener('mousemove', (e) => {
        if (!document.body.classList.contains('modo-bruxo')) return;
        if (Math.random() < 0.3) criarBrilho(e.pageX, e.pageY);
    });

    function criarBrilho(x, y, scale = 1) {
        const brilho = document.createElement('div');
        brilho.classList.add('po-magico');
        if (x === undefined) {
            const rect = envelope.getBoundingClientRect();
            x = rect.left + rect.width / 2; y = rect.top + rect.height / 2;
        }
        const tam = (Math.random() * 6 + 4) * scale;
        brilho.style.left = `${x}px`;
        brilho.style.top = `${y}px`;
        brilho.style.width = `${tam}px`;
        brilho.style.height = `${tam}px`;
        document.body.appendChild(brilho);
        setTimeout(() => brilho.remove(), 1000);
    }

    function criarParticulaNoCaractere(x, y) {
        for (let i = 0; i < 2; i++) {
            const offsetX = (Math.random() - 0.5) * 15;
            const offsetY = (Math.random() - 0.5) * 15;
            criarBrilho(x + offsetX, y + offsetY, 0.7);
        }
    }

    function criarEfeitoTexto(tipo) {
        if (!envelope.classList.contains('agitado')) return;
        const som = document.createElement('div');
        som.classList.add('texto-som');
        const txt = sonsHQ[Math.floor(Math.random() * sonsHQ.length)];
        const cor = cores[Math.floor(Math.random() * cores.length)];
        som.innerText = txt; som.classList.add(cor);

        const rect = envelope.getBoundingClientRect();
        const posX = rect.left + rect.width / 2 + (Math.random() * 100 - 50);
        const posY = rect.top + rect.height / 2 + (Math.random() * 60 - 30);
        som.style.left = `${posX}px`; som.style.top = `${posY}px`;
        som.style.setProperty('--rotacao', `${Math.random() * 40 - 20}deg`);

        if (tipo === 'grande') som.style.fontSize = "30px";
        document.body.appendChild(som);
        setTimeout(() => som.remove(), 600);
    }

    function agendarSonsSincronizados() {
        limparSonsAgendados();
        timeoutsSom.push(setTimeout(() => { if (envelope.classList.contains('agitado')) { criarEfeitoTexto('pequeno'); tocarSomPapel(); } }, 400));
        timeoutsSom.push(setTimeout(() => { if (envelope.classList.contains('agitado')) { criarEfeitoTexto('grande'); tocarSomPapel(); } }, 1400));
    }
    function limparSonsAgendados() { timeoutsSom.forEach(id => clearTimeout(id)); timeoutsSom = []; }

    // --- 4. DIGITAÇÃO DA CARTA ---
    function iniciarDigitacaoMagica() {
        const paragrafos = document.querySelectorAll('#texto-origem p');
        let idx = 0; areaTextoMagico.innerHTML = "";

        function digitar() {
            if (idx >= paragrafos.length) {
                assinatura.classList.remove('escondido');
                assinatura.classList.add('mostrar-suave');
                const divCarta = document.querySelector('.conteudo-carta');
                divCarta.scrollTop = divCarta.scrollHeight;
                setTimeout(() => {
                    areaBotoes.classList.remove('escondido');
                    areaBotoes.classList.add('mostrar-suave');
                    divCarta.scrollTop = divCarta.scrollHeight;
                }, 500);
                return;
            }

            const novoP = document.createElement('p');
            areaTextoMagico.appendChild(novoP);
            const txt = paragrafos[idx].innerText;
            const html = paragrafos[idx].innerHTML;
            let charIdx = 0;
            novoP.classList.add('cursor-digitando');

            const intv = setInterval(() => {
                const charAtual = txt.charAt(charIdx);
                novoP.textContent += charAtual;
                if (charAtual.trim() !== "") {
                    try {
                        const range = document.createRange();
                        const textNode = novoP.firstChild;
                        if (textNode) {
                            range.setStart(textNode, charIdx);
                            range.setEnd(textNode, charIdx + 1);
                            const rect = range.getBoundingClientRect();
                            if (rect.width > 0) criarParticulaNoCaractere(rect.right, rect.top + rect.height / 2);
                        }
                    } catch (e) { }
                }
                charIdx++;
                const divCarta = document.querySelector('.conteudo-carta');
                divCarta.scrollTop = divCarta.scrollHeight;
                if (charIdx >= txt.length) {
                    clearInterval(intv);
                    novoP.innerHTML = html;
                    novoP.classList.remove('cursor-digitando');
                    idx++;
                    setTimeout(digitar, 300);
                }
            }, 35);
        }
        digitar();
    }

    // --- 5. MAPA DO MAROTO ---
    function iniciarMapaDoMaroto() {
        gerarTrilhaCurva(1);
        setTimeout(() => { gerarTrilhaCurva(2); }, 2000);
        setTimeout(iniciarIntroTrivia, 6000);
    }

    function gerarTrilhaCurva(zona) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        let minY, maxY;
        if (zona === 1) { minY = 50; maxY = (h / 2) - 50; } else { minY = (h / 2) + 50; maxY = h - 50; }
        const direcao = Math.random() > 0.5 ? 1 : -1;
        let sx = (direcao === 1) ? -50 : w + 50;
        let ex = (direcao === 1) ? w + 50 : -50;
        const sy = Math.random() * (maxY - minY) + minY;
        const ey = Math.random() * (maxY - minY) + minY;
        const cx = w / 2 + (Math.random() - 0.5) * 300;
        const cy = Math.random() * (maxY - minY) + minY + (Math.random() - 0.5) * 400;
        const passos = 50; let atual = 0;

        const intv = setInterval(() => {
            if (atual > passos) {
                clearInterval(intv);
                setTimeout(() => gerarTrilhaCurva(zona), Math.random() * 2000 + 1000);
                return;
            }
            const t = atual / passos; const invT = 1 - t;
            const x = (invT * invT * sx) + (2 * invT * t * cx) + (t * t * ex);
            const y = (invT * invT * sy) + (2 * invT * t * cy) + (t * t * ey);
            const dx = 2 * invT * (cx - sx) + 2 * t * (ex - cx);
            const dy = 2 * invT * (cy - sy) + 2 * t * (ey - cy);
            const angRad = Math.atan2(dy, dx);
            const rot = angRad * (180 / Math.PI) + 90;

            const pe = document.createElement('div');
            pe.classList.add('pegada');
            const ladoPe = (atual % 2 === 0) ? -1 : 1;
            const ox = Math.cos(angRad + Math.PI / 2) * 20 * ladoPe;
            const oy = Math.sin(angRad + Math.PI / 2) * 20 * ladoPe;

            pe.style.left = `${x + ox}px`; pe.style.top = `${y + oy}px`;
            pe.style.transform = `rotate(${rot}deg)`;
            pe.classList.add('aparecer');
            camadaMapa.appendChild(pe);
            setTimeout(() => pe.remove(), 3500);
            atual++;
        }, 300);
    }

    // --- 5.5 QUIZ TRIVIA (ATUALIZADO: MONITOR CHEFE) ---
    const perguntasTrivia = [
        {
            pergunta: "Vamos começar com sinceridade total. Se eu te oferecesse um suco de abóbora com 3 gotas de Veritaserum (a poção da verdade absoluta) e perguntasse 'Quem é o seu bruxo favorito?', o que você seria obrigada a responder?",
            opcoes: ["Harry Potter", "Stevan (O Monitor Chefe)", "Rony Weasley", "Draco Malfoy"],
            correta: 1,
            explicacao: "Sob o efeito do Veritaserum, é impossível mentir. A verdade do seu coração seria revelada imediatamente."
        },
        {
            pergunta: "Vamos testar se os Feitiços 'Repelo Trouxa' funcionam em você. Se você fosse uma impostora tentando olhar para o Castelo de Hogwarts, o que seus olhos veriam?",
            opcoes: ["Um castelo brilhante e convidativo", "Um terreno baldio vazio", "Ruínas velhas com um aviso de 'PERIGO'", "Uma névoa espessa sem fim"],
            correta: 2,
            explicacao: "É assim que protegemos a escola. Se você vê o castelo, a magia te aceita."
        },
        {
            pergunta: "Defesa Contra as Artes das Trevas: Um Bicho-Papão apareceu e tentou te assustar mostrando um futuro impossível onde não estamos juntos. Qual feitiço você usa para mostrar que esse medo é bobo e rir da cara dele?",
            opcoes: ["Avada Kedavra", "Riddikulus", "Expelliarmus", "Crucio"],
            correta: 1,
            explicacao: "O feitiço Riddikulus transforma o medo em algo engraçado. A ideia de não estarmos juntos é tão absurda que chega a ser ridícula, não é?"
        },
        {
            pergunta: "A Amortentia é a poção do amor mais poderosa do mundo. Para provar que você sente a magia do amor, me diga: qual é a característica mais peculiar do cheiro dela?",
            opcoes: ["Tem cheiro de rosas para todos", "Não possui cheiro algum", "Tem um cheiro diferente para cada pessoa, baseado no que ela ama", "Tem cheiro de caldeirão novo"],
            correta: 2,
            explicacao: "Ela reflete a atração pessoal. Para mim, por exemplo, ela tem exatamente o seu perfume."
        },
        {
            pergunta: "O Monitor decidiu usar Legilimência (ler mentes) para verificar se você é uma espiã ou se é realmente a minha namorada. O que ele encontraria na sua mente com certeza absoluta?",
            opcoes: ["Planos para roubar minha sobremesa", "A senha do Wi-Fi de Hogwarts", "A certeza de que sou o grande amor da sua vida", "Vontade de dormir"],
            correta: 2,
            explicacao: "Não adianta usar Oclumência para esconder... seus olhos já me dizem isso todo dia. Identidade confirmada."
        },
        {
            pergunta: "O Monitor ganhou acesso à Penseira para guardar memórias eternas. Se eu tivesse que escolher apenas UMA lembrança nossa para rever para sempre, qual seria?",
            opcoes: ["O dia do nosso primeiro beijo", "O dia 12/12/2018", "Aquele dia que rimos sem parar", "É impossível escolher. Eu guardaria cada segundo dos últimos 7 anos"],
            correta: 3,
            explicacao: "Uma magia como a nossa não cabe em um frasco só. Minha memória favorita é a nossa história inteira."
        },
        {
            pergunta: "Última verificação do Ministério: Trouxas confiam em ciência, Comensais em poder. Em qual magia superior você confia para vencer o tempo e a morte?",
            opcoes: ["A Varinha das Varinhas", "A Pedra Filosofal", "O Nosso Amor", "O Expecto Patronum"],
            correta: 2,
            explicacao: "Dumbledore sempre disse: é uma força mais maravilhosa e mais terrível que a morte. E ela é nossa."
        }
    ];

    let indicePerguntaTrivia = 0;

    function iniciarIntroTrivia() {
        const camadaTrivia = document.getElementById('camada-trivia');
        camadaTrivia.classList.remove('escondido');
        document.getElementById('btn-start-trivia').addEventListener('click', () => {
            tocarSomPapel();
            document.getElementById('intro-trivia').classList.add('escondido');
            document.getElementById('jogo-trivia').classList.remove('escondido');
            carregarPerguntaTrivia();
        });
    }

    function carregarPerguntaTrivia() {
        const dados = perguntasTrivia[indicePerguntaTrivia];
        document.getElementById('pergunta-texto').innerText = dados.pergunta;
        const divOpcoes = document.getElementById('opcoes-trivia');
        divOpcoes.innerHTML = '';
        document.getElementById('feedback-trivia').classList.add('escondido');

        dados.opcoes.forEach((opcao, index) => {
            const btn = document.createElement('button');
            btn.classList.add('botao-opcao');
            btn.innerText = opcao;
            btn.addEventListener('click', () => verificarRespostaTrivia(index, btn));
            divOpcoes.appendChild(btn);
        });
    }

    function verificarRespostaTrivia(indexEscolhido, botaoClicado) {
        const dados = perguntasTrivia[indicePerguntaTrivia];
        const botoes = document.querySelectorAll('.botao-opcao');
        botoes.forEach(b => b.classList.add('desabilitado'));

        if (indexEscolhido === dados.correta) {
            botaoClicado.classList.add('opcao-correta');
            const acerto = audioMagia.cloneNode(); acerto.volume = CONFIG.volumes.magia; acerto.play();
        } else {
            botaoClicado.classList.add('opcao-errada');
            botoes[dados.correta].classList.remove('desabilitado');
            botoes[dados.correta].classList.add('opcao-correta');
        }

        const feedback = document.getElementById('feedback-trivia');
        document.getElementById('explicacao-texto').innerText = dados.explicacao;
        feedback.classList.remove('escondido');

        const btnNext = document.getElementById('btn-next-trivia');
        const novoBtn = btnNext.cloneNode(true);
        btnNext.parentNode.replaceChild(novoBtn, btnNext);

        novoBtn.addEventListener('click', () => {
            tocarSomPapel();
            indicePerguntaTrivia++;
            if (indicePerguntaTrivia < perguntasTrivia.length) {
                carregarPerguntaTrivia();
            } else {
                finalizarTrivia();
            }
        });
    }

    function finalizarTrivia() {
        document.getElementById('jogo-trivia').classList.add('escondido');
        document.getElementById('final-trivia').classList.remove('escondido');
        document.getElementById('btn-ir-pomo').addEventListener('click', () => {
            document.getElementById('camada-trivia').style.opacity = '0';
            setTimeout(() => {
                document.getElementById('camada-trivia').classList.add('escondido');
                iniciarMiniGamePomo();
            }, 1000);
        });
    }

    // --- 6. MINI GAME: POMO (COM DIFICULDADE AJUSTÁVEL) ---
    let tentativasFuga = 0;

    function iniciarMiniGamePomo() {
        const camadaJogo = document.getElementById('camada-jogo');
        const textoAviso = document.getElementById('texto-aviso');
        const textoMissao = document.getElementById('texto-missao');
        const pomo = document.getElementById('pomo');

        tentativasFuga = 0;

        camadaJogo.classList.remove('escondido');
        setTimeout(() => textoAviso.classList.add('aparecer'), 500);

        setTimeout(() => {
            textoAviso.classList.remove('aparecer');
            textoAviso.style.opacity = '0';
            setTimeout(() => {
                textoAviso.style.display = 'none';
                textoMissao.classList.remove('escondido');
                textoMissao.style.opacity = '1';
                pomo.classList.remove('escondido');
                moverPomo();
            }, 1000);
        }, 3500);
    }

    function moverPomo() {
        const pomo = document.getElementById('pomo');
        if (pomo.classList.contains('capturado')) return;

        const maxW = window.innerWidth - 100;
        const maxH = window.innerHeight - 100;
        const novoX = Math.random() * maxW;
        const novoY = Math.random() * maxH;

        pomo.style.left = `${novoX}px`; pomo.style.top = `${novoY}px`;

        const indiceSom = Math.floor(Math.random() * listaSonsPomo.length);
        const somVoo = new Audio(listaSonsPomo[indiceSom]);
        somVoo.volume = CONFIG.volumes.pomo_voando;
        somVoo.play().catch(e => { });

        setTimeout(moverPomo, 600);
    }

    document.getElementById('pomo').addEventListener('mouseover', (e) => {
        const pomo = e.currentTarget;
        if (pomo.classList.contains('capturado')) return;

        // Usa o valor do CONFIG para definir a dificuldade
        if (tentativasFuga < CONFIG.jogo.quantas_vezes_foge) {
            tentativasFuga++;
            const maxW = window.innerWidth - 100;
            const maxH = window.innerHeight - 100;
            pomo.style.left = `${Math.random() * maxW}px`;
            pomo.style.top = `${Math.random() * maxH}px`;

            const somFuga = new Audio(listaSonsPomo[0]);
            somFuga.volume = CONFIG.volumes.pomo_fuga;
            somFuga.play().catch(() => { });
        }
    });

    document.getElementById('pomo').addEventListener('click', (e) => {
        e.stopPropagation();
        const pomo = e.currentTarget;
        if (pomo.classList.contains('capturado')) return;

        if (navigator.vibrate) navigator.vibrate([100, 50, 100]);

        pomo.classList.add('capturado');
        pomo.style.left = 'calc(50% - 60px)'; pomo.style.top = 'calc(50% - 60px)';

        document.getElementById('texto-missao').style.opacity = '0';
        const msgVitoria = document.getElementById('mensagem-vitoria');
        msgVitoria.classList.remove('escondido');
        msgVitoria.classList.add('aparecer');

        audioMagia.play();
    });

    btnContinuar.addEventListener('click', (e) => {
        e.stopPropagation();
        iniciarCerimoniaChapeu();
    });

    // --- 7. CHAPÉU SELETOR PERGUNTAS ---
    const perguntasChapeu = [
        { 
            pergunta: "Estamos em Hogsmeade e começa a nevar forte. Em vez de voltar para o castelo, eu sugiro uma aventura. Para onde você me levaria?", 
            opcoes: [
                "Para a Casa dos Gritos, ver se os fantasmas são reais", 
                "Para uma livraria escondida em um beco que só você conhece", 
                "Para o Três Vassouras, beber cerveja amanteigada no calor da lareira", 
                "Para a Dedosdemel, tentar pegar os melhores doces do estoque"
            ] 
        },
        { 
            pergunta: "Encontramos o Espelho de Ojesed, que mostra o desejo mais profundo do coração. Quando olhamos juntos, o que vemos?", 
            opcoes: [
                "Nós dois viajando o mundo mágico e descobrindo segredos antigos", 
                "Nós dois liderando uma revolução mágica de sucesso", 
                "Uma casa cheia, tranquila, com um belo jardim e muita paz", 
                "Nós dois em uma batalha épica, vencendo contra todas as probabilidades"
            ] 
        },
        { 
            pergunta: "Durante uma aula de Poções, eu acidentalmente explodo meu caldeirão (de novo). Qual a sua reação imediata?", 
            opcoes: [
                "Rir alto da minha cara, mas me ajudar a limpar tudo com carinho", 
                "Revirar os olhos, mas consertar minha poção discretamente para eu não zerar", 
                "Entrar na frente para me defender quando o Snape vier tirar pontos", 
                "Analisar a explosão para entender quimicamente onde eu errei na mistura"
            ] 
        },
        { 
            pergunta: "Se tivéssemos que guardar a alma do nosso relacionamento em um objeto eterno, qual seria?", 
            opcoes: [
                "Um anel de família antigo e valioso", 
                "Uma espada que só aparece quando precisamos lutar", 
                "Um álbum de fotos feito à mão com nossas memórias", 
                "Uma bússola que aponta não para o norte, mas para sonhos impossíveis"
            ] 
        },
        { 
            pergunta: "Por fim, o Chapéu precisa saber: O que torna a sua magia diferente da de todos os outros?", 
            opcoes: [
                "Eu protejo quem amo com uma ferocidade incontrolável", 
                "Eu transformo qualquer dia comum em algo criativo e único", 
                "Eu tenho a ambição de fazer o impossível acontecer", 
                "Eu permaneço constante e leal, não importa a tempestade"
            ] 
        }
    ];

    function iniciarCerimoniaChapeu() {
        document.getElementById('camada-jogo').style.opacity = '0';
        setTimeout(() => document.getElementById('camada-jogo').classList.add('escondido'), 1000);
        const camadaChapeu = document.getElementById('camada-chapeu');
        camadaChapeu.classList.remove('escondido');
        setTimeout(() => fazerPergunta(0), 1000);
    }

    function reagirChapeu(indexPergunta, callbackProximaPergunta) {
        const imgChapeu = document.getElementById('img-chapeu');
        const balao = document.getElementById('balao-chapeu');
        const areaOpcoes = document.getElementById('opcoes-chapeu');

        if (indexPergunta >= CONFIG.reacoes_quiz.length) {
            callbackProximaPergunta();
            return;
        }

        const reacao = CONFIG.reacoes_quiz[indexPergunta];
        const audioSrc = listaAudiosReacoes[indexPergunta]; // Pega da lista mapeada

        areaOpcoes.innerHTML = "";

        const audio = new Audio(audioSrc);
        audio.volume = CONFIG.volumes.chapeu_fala;
        audio.play().catch(e => { });

        balao.innerText = reacao.texto;
        balao.classList.remove('escondido');
        balao.classList.add('aparecer');
        imgChapeu.style.animation = "pensar 1s ease-in-out infinite";

        setTimeout(() => {
            balao.classList.remove('aparecer');
            balao.classList.add('escondido');
            imgChapeu.style.animation = "none";
            callbackProximaPergunta();
        }, reacao.duracao);
    }

    function fazerPergunta(index) {
        const textoChapeu = document.getElementById('texto-chapeu');
        const areaOpcoes = document.getElementById('opcoes-chapeu');
        const imgChapeu = document.getElementById('img-chapeu');

        areaOpcoes.innerHTML = "";

        if (index >= perguntasChapeu.length) {
            decidirCasa();
            return;
        }

        const dados = perguntasChapeu[index];
        imgChapeu.style.animation = "pensar 0.5s ease-in-out";
        setTimeout(() => imgChapeu.style.animation = "none", 500);

        textoChapeu.style.opacity = 0;
        setTimeout(() => {
            textoChapeu.innerText = dados.pergunta;
            textoChapeu.style.opacity = 1;

            dados.opcoes.forEach((opcao, i) => {
                const btn = document.createElement('button');
                btn.classList.add('botao-resposta');
                btn.innerText = opcao;
                btn.style.animationDelay = `${i * 0.1}s`;

                btn.addEventListener('click', () => {
                    tocarSomPapel();
                    reagirChapeu(index, () => {
                        fazerPergunta(index + 1);
                    });
                });
                areaOpcoes.appendChild(btn);
            });
        }, 300);
    }

    // --- 8. DECISÃO FINAL (TEMPOS NO CONFIG) ---
    function decidirCasa() {
        const textoChapeu = document.getElementById('texto-chapeu');
        const areaOpcoes = document.getElementById('opcoes-chapeu');
        const containerChapeu = document.querySelector('.chapeu-container');

        textoChapeu.innerText = "";
        areaOpcoes.innerHTML = "";

        audioChapeuFinal.currentTime = 0;
        audioChapeuFinal.play().catch(e => { });

        containerChapeu.classList.add('chapeu-pensando');

        // Usa os tempos do CONFIG
        const T = CONFIG.tempos_chapeu;
        const legendas = [
            { tempo: T.legenda_1, texto: "Hum... É bastante inteligente" },
            { tempo: T.legenda_2, texto: "Você consegue refletir com clareza sobre o que intriga outras pessoas" },
            { tempo: T.legenda_3, texto: "É muito sagaz..." },
            { tempo: T.legenda_4, texto: "E aprende rápido!" },
            { tempo: T.legenda_5, texto: "Talvez o melhor seja..." }
        ];

        legendas.forEach(legenda => {
            setTimeout(() => {
                textoChapeu.innerText = legenda.texto;
            }, legenda.tempo);
        });

        setTimeout(() => {
            containerChapeu.classList.remove('chapeu-pensando');
            containerChapeu.classList.add('chapeu-gritando');
            textoChapeu.innerText = "";

            audioMagia.currentTime = 0;
            audioMagia.play();

            const resultado = document.getElementById('resultado-final');
            resultado.classList.remove('escondido');
            setTimeout(() => resultado.classList.add('revelar'), 100);

            for (let i = 0; i < 60; i++) {
                setTimeout(criarParticulaFinal, i * 40);
            }

            setTimeout(iniciarGrandFinale, 5000);

        }, T.revelacao);
    }

    // --- 9. GRAND FINALE (ALOHOMORA) ---
    function iniciarGrandFinale() {
        document.getElementById('camada-chapeu').style.opacity = '0';
        const camadaFinal = document.getElementById('camada-final');
        camadaFinal.classList.remove('escondido');
        audioTema.volume = 0.05;

        const btnAlohomora = document.getElementById('botao-alohomora');
        btnAlohomora.addEventListener('click', () => {
            if (navigator.vibrate) navigator.vibrate(1000);

            audioDestrancar.play();
            btnAlohomora.style.transform = 'scale(1.5)';
            btnAlohomora.style.opacity = '0';

            const tituloFinal = document.getElementById('titulo-final');
            const textoInstrucao = document.getElementById('texto-instrucao');
            tituloFinal.style.opacity = '0';
            textoInstrucao.style.opacity = '0';

            setTimeout(() => {
                tituloFinal.style.display = 'none';
                textoInstrucao.style.display = 'none';
                btnAlohomora.style.display = 'none';

                const msgAmor = document.getElementById('mensagem-final-amor');
                msgAmor.classList.remove('escondido');
                setTimeout(() => msgAmor.classList.add('revelar'), 100);

                for (let i = 0; i < 100; i++) {
                    setTimeout(() => criarParticulaFinal(), i * 30);
                }
            }, 1000);
        });
    }

    // --- 10. CRONÔMETRO (VIRA-TEMPO) ---
    const btnViraTempo = document.getElementById('btn-vira-tempo');

    if (btnViraTempo) {
        btnViraTempo.addEventListener('click', () => {
            document.getElementById('camada-final').style.opacity = '0';
            audioMagia.play();

            setTimeout(() => {
                document.getElementById('camada-final').classList.add('escondido');
                document.getElementById('camada-cronometro').classList.remove('escondido');
                iniciarContagemTempo();
            }, 1000);
        });
    }

    function iniciarContagemTempo() {
        // Data: 12/12/2018 00:00 (Brasília)
        const dataInicio = new Date(2018, 11, 12, 0, 0, 0);

        function atualizar() {
            const agora = new Date();

            let anos = agora.getFullYear() - dataInicio.getFullYear();
            let mesAtual = agora.getMonth();
            let diaAtual = agora.getDate();
            let mesInicio = dataInicio.getMonth();
            let diaInicio = dataInicio.getDate();

            if (mesAtual < mesInicio || (mesAtual === mesInicio && diaAtual < diaInicio)) {
                anos--;
            }

            let ultimoAniversario = new Date(dataInicio);
            ultimoAniversario.setFullYear(dataInicio.getFullYear() + anos);

            let diff = agora - ultimoAniversario;

            const dias = Math.floor(diff / (1000 * 60 * 60 * 24));
            const horas = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const segundos = Math.floor((diff % (1000 * 60)) / 1000);

            document.getElementById('anos').innerText = anos;
            document.getElementById('dias').innerText = dias;
            document.getElementById('horas').innerText = horas;
            document.getElementById('minutos').innerText = minutos;
            document.getElementById('segundos').innerText = segundos;
        }

        setInterval(atualizar, 1000);
        atualizar();
    }

    function criarParticulaFinal() {
        const p = document.createElement('div');
        p.classList.add('po-magico');
        p.style.background = Math.random() > 0.5 ? '#0e1a40' : '#946b2d';
        const x = window.innerWidth / 2 + (Math.random() - 0.5) * 400;
        const y = window.innerHeight / 2 + (Math.random() - 0.5) * 400;
        p.style.left = x + 'px'; p.style.top = y + 'px';
        p.style.width = '8px'; p.style.height = '8px';
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1500);
    }

    // --- EVENTOS INICIAIS ---
    btnIniciar.addEventListener('click', () => {
        audioMagia.play().catch(e => { });
        telaInicial.classList.add('escondido');
        setTimeout(() => {
            envelope.classList.add('voando-entrada');
            intervaloBrilho = setInterval(() => criarBrilho(), 30);
        }, 500);
    });

    envelope.addEventListener('animationstart', (e) => { if (e.animationName === 'se-mexendo') agendarSonsSincronizados(); });
    envelope.addEventListener('animationiteration', (e) => { if (e.animationName === 'se-mexendo') agendarSonsSincronizados(); });
    envelope.addEventListener('animationend', (e) => {
        if (e.animationName === 'rota-de-voo') {
            audioMagia.pause(); envelope.classList.remove('voando-entrada');
            envelope.classList.add('agitado'); clearInterval(intervaloBrilho);
        }
    });

    document.querySelector('.carta').addEventListener('click', (e) => e.stopPropagation());

    envelope.addEventListener('click', (e) => {
        if (e.target.closest('.botao-magico')) return;
        if (envelope.classList.contains('sumindo')) return;
        if (!envelope.classList.contains('aberto')) {
            envelope.classList.remove('agitado');
            envelope.classList.add('aberto');
            audioAbrir.play();
            audioTema.play().catch(e => { });
            limparSonsAgendados();
            if (!textoJaDigitado) {
                setTimeout(iniciarDigitacaoMagica, 1000);
                textoJaDigitado = true;
            }
        }
    });

    if (btnVarinha) {
        btnVarinha.addEventListener('click', (e) => {
            e.stopPropagation();
            document.body.classList.add('modo-bruxo');
            audioMagia.currentTime = 0; audioMagia.play().catch(e => { });
            btnVarinha.style.display = 'none';
            btnMapa.classList.remove('escondido');
            btnMapa.classList.add('mostrar-suave');
        });
    }

    if (btnMapa) {
        btnMapa.addEventListener('click', (e) => {
            e.stopPropagation();
            audioMapa.play().catch(e => { });
            areaBotoes.innerHTML = ''; areaBotoes.style.display = 'none';
            envelope.classList.add('sumindo');
            setTimeout(() => camadaMapa.classList.add('abrindo'), 200);
            setTimeout(() => {
                envelope.classList.add('removido');
                iniciarMapaDoMaroto();
            }, 1700);
        });
    }
});