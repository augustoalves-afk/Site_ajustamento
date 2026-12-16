
// =========================================
// CONFIGURACAO INICIAL
// =========================================

let n = 4;
let u = 2;


function elemento(id) {

    return document.getElementById(id);

}


// =========================================
// CONVERTER TEXTO EM NUMERO
// =========================================

function numero(texto) {

    texto = String(texto).trim().replace(",", ".");

    if (texto === "") {

        return NaN;

    }

    return Number(texto);

}


// =========================================
// CRIACAO DAS MATRIZES
// =========================================

function criarMatriz(nome, linhas, colunas) {

    const container = elemento("matriz-" + nome);


    // Guardar os valores existentes

    const anteriores = {};

    container.querySelectorAll("input").forEach(celula => {

        const chave =
            celula.dataset.linha + "-" +
            celula.dataset.coluna;

        anteriores[chave] = celula.value;

    });


    // Criar o elemento com colchetes

    const matriz = document.createElement("div");

    matriz.className = "matriz-matematica";


    // Criar tabela sem bordas

    const tabela = document.createElement("table");

    tabela.className = "matriz-tabela";


    // Percorrer as linhas

    for (let i = 0; i < linhas; i++) {

        const linha = tabela.insertRow();


        // Percorrer as colunas

        for (let j = 0; j < colunas; j++) {

            const td = linha.insertCell();

            const input = document.createElement("input");


            // Configuracao da celula

            input.type = "text";
            input.inputMode = "decimal";
            input.autocomplete = "off";
            input.spellcheck = false;

            input.placeholder = "0";

            input.dataset.matriz = nome;
            input.dataset.linha = i;
            input.dataset.coluna = j;


            input.setAttribute(

                "aria-label",

                `${nome}, linha ${i + 1}, coluna ${j + 1}`

            );


            // Recuperar valores anteriores

            const chave = i + "-" + j;

            input.value = anteriores[chave] ?? "";


            // =================================
            // MATRIZ DE PESOS
            // =================================

            if (nome === "P") {

                const tipo = elemento("tipo-P").value;

                input.value =
                    anteriores[chave] ??
                    (i === j ? "1" : "0");


                // Matriz identidade

                if (tipo === "identidade") {

                    input.value = i === j ? "1" : "0";

                    input.disabled = true;

                }


                // Matriz diagonal

                if (tipo === "diagonal" && i !== j) {

                    input.value = "0";

                    input.disabled = true;

                }

            }


            // Vetor L calculado automaticamente

            if (nome === "L") {

                input.readOnly = true;

            }


            // Eventos da celula

            input.addEventListener("input", atualizarL);

            input.addEventListener("keydown", navegar);

            input.addEventListener("paste", colarExcel);


            input.addEventListener("focus", function () {

                input.select();

            });


            // Adicionar celula

            td.appendChild(input);

        }

    }


    // Exibir a matriz

    matriz.appendChild(tabela);

    container.replaceChildren(matriz);

}


// =========================================
// LOCALIZAR UMA CELULA
// =========================================

function localizarCelula(nome, i, j) {

    return elemento("matriz-" + nome).querySelector(

        `input[data-linha="${i}"][data-coluna="${j}"]`

    );

}


// =========================================
// GERAR MATRIZES
// =========================================

function gerarMatrizes() {

    const novoN = Number(elemento("n").value);

    const novoU = Number(elemento("u").value);


    // Verificar as dimensoes

    if (

        !Number.isInteger(novoN) ||
        !Number.isInteger(novoU) ||
        novoN < 1 ||
        novoU < 1 ||
        novoN > 100 ||
        novoU > 50 ||
        novoN < novoU

    ) {

        elemento("aviso").textContent =

            "Informe dimensões válidas, " +
            "com n maior ou igual a u.";

        return;

    }


    n = novoN;

    u = novoU;


    // Graus de liberdade

    elemento("gl").textContent = n - u;


    if (n === u) {

        elemento("aviso").textContent =

            "Sem redundância: variância a posteriori indisponível.";

    } else {

        elemento("aviso").textContent = "";

    }


    // Dimensoes

    elemento("dim-A").textContent = `${n} × ${u}`;

    elemento("dim-P").textContent = `${n} × ${n}`;


    // Criar matrizes e vetores

    criarMatriz("A", n, u);

    criarMatriz("Lb", n, 1);

    criarMatriz("L0", n, 1);

    criarMatriz("X0", u, 1);

    criarMatriz("P", n, n);

    criarMatriz("L", n, 1);


    atualizarL();

    elemento("resultados").hidden = true;

    elemento("erro-calculo").textContent = "";

}


// =========================================
// CALCULO AUTOMATICO DO VETOR L
// L = Lb - L0
// =========================================

function atualizarL() {

    for (let i = 0; i < n; i++) {

        const lb = localizarCelula("Lb", i, 0);

        const l0 = localizarCelula("L0", i, 0);

        const l = localizarCelula("L", i, 0);


        if (!lb || !l0 || !l) {

            continue;

        }


        const valorLb = numero(lb.value);

        const valorL0 = numero(l0.value);


        if (

            Number.isFinite(valorLb) &&
            Number.isFinite(valorL0)

        ) {

            l.value = Number(

                (valorLb - valorL0).toPrecision(12)

            );

        } else {

            l.value = "";

        }

    }


    elemento("resultados").hidden = true;

}


// =========================================
// NAVEGACAO PELO TECLADO
// =========================================

function navegar(evento) {

    const celula = evento.target;

    const nome = celula.dataset.matriz;


    let i = Number(celula.dataset.linha);

    let j = Number(celula.dataset.coluna);


    switch (evento.key) {

        case "ArrowUp":

            i--;

            break;


        case "ArrowDown":

        case "Enter":

            i++;

            break;


        case "ArrowLeft":

            j--;

            break;


        case "ArrowRight":

            j++;

            break;


        default:

            return;

    }


    const destino = localizarCelula(nome, i, j);


    if (destino && !destino.disabled) {

        evento.preventDefault();

        destino.focus();

        destino.select();

    }

}


// =========================================
// COLAR DADOS DO EXCEL
// =========================================

function colarExcel(evento) {

    if (evento.target.readOnly) {

        return;

    }


    const texto = evento.clipboardData.getData("text");


    // Colagem de apenas uma celula

    if (!texto.includes("\t") && !texto.includes("\n")) {

        return;

    }


    evento.preventDefault();


    const nome = evento.target.dataset.matriz;


    const linhaInicial = Number(

        evento.target.dataset.linha

    );


    const colunaInicial = Number(

        evento.target.dataset.coluna

    );


    // Separar as linhas

    const linhas = texto

        .replace(/\r/g, "")

        .replace(/\n$/, "")

        .split("\n");


    for (let i = 0; i < linhas.length; i++) {

        const colunas = linhas[i].split("\t");


        for (let j = 0; j < colunas.length; j++) {

            const celula = localizarCelula(

                nome,

                linhaInicial + i,

                colunaInicial + j

            );


            if (

                celula &&
                !celula.disabled &&
                !celula.readOnly

            ) {

                celula.value = colunas[j].trim();

            }

        }

    }


    atualizarL();

}


// =========================================
// LER OS VALORES DAS MATRIZES
// =========================================

function lerMatriz(nome, linhas, colunas) {

    const matriz = [];


    for (let i = 0; i < linhas; i++) {

        const linha = [];


        for (let j = 0; j < colunas; j++) {

            const celula = localizarCelula(nome, i, j);

            const valor = numero(celula.value);


            if (!Number.isFinite(valor)) {

                celula.focus();


                throw new Error(

                    `Preencha ${nome}, linha ${i + 1}, ` +
                    `coluna ${j + 1} com um número válido.`

                );

            }


            linha.push(valor);

        }


        matriz.push(linha);

    }


    return matriz;

}


// =========================================
// ENVIAR AS MATRIZES PARA O PYTHON
// =========================================

async function realizarAjustamento() {

    elemento("erro-calculo").textContent = "";

    elemento("resultados").hidden = true;


    const botao = elemento("ajustar");

    botao.disabled = true;

    botao.textContent = "Calculando...";


    try {

        // Verificar se as dimensoes foram atualizadas

        if (

            Number(elemento("n").value) !== n ||
            Number(elemento("u").value) !== u

        ) {

            throw new Error(

                "Clique em Gerar matrizes antes de continuar."

            );

        }


        // Ler os dados

        const dados = {

            A: lerMatriz("A", n, u),

            P: lerMatriz("P", n, n),

            Lb: lerMatriz("Lb", n, 1),

            L0: lerMatriz("L0", n, 1),

            X0: lerMatriz("X0", u, 1)

        };


        // Enviar os dados ao Flask

        const resposta = await fetch(

            "/api/parametrico/matricial",

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(dados)

            }

        );


        // Verificar a resposta

        if (

            !resposta.headers
                .get("content-type")
                ?.includes("application/json")

        ) {

            throw new Error(

                "A API de ajustamento não está disponível. " +
                "Confira o arquivo app.py."

            );

        }


        const resultado = await resposta.json();


        if (!resposta.ok) {

            throw new Error(

                resultado.erro || "Erro no ajustamento."

            );

        }


        // Exibir os resultados

        await exibirResultados(resultado);


    } catch (erro) {

        elemento("erro-calculo").textContent = erro.message;


    } finally {

        botao.disabled = false;

        botao.textContent = "Realizar ajustamento";

    }

}


// =========================================
// FORMATAR OS NUMEROS
// =========================================

function formatar(valor) {

    if (

        valor === null ||
        valor === undefined ||
        !Number.isFinite(Number(valor))

    ) {

        return "Não disponível";

    }


    // Eliminar zeros desnecessarios

    return Number(

        Number(valor).toPrecision(8)

    ).toString();

}


// =========================================
// CRIAR MATRIZ DE RESULTADO
// =========================================

function criarResultado(titulo, formula, valores) {

    const bloco = document.createElement("div");

    bloco.className = "etapa-resultado";


    // Titulo

    const h3 = document.createElement("h3");

    h3.textContent = titulo;

    bloco.appendChild(h3);


    // Equacao matematica

    const equacao = document.createElement("div");

    equacao.className = "formula-resultado";

    equacao.textContent = "\\[" + formula + "\\]";

    bloco.appendChild(equacao);


    // Verificar se existe resultado

    if (valores === null || valores === undefined) {

        const aviso = document.createElement("p");

        aviso.textContent = "Não disponível";

        bloco.appendChild(aviso);

        return bloco;

    }


    // Colchetes

    const matriz = document.createElement("div");

    matriz.className = "matriz-matematica";


    // Tabela matematica

    const tabela = document.createElement("table");

    tabela.className = "matriz-resultado";


    for (const valoresLinha of valores) {

        const linha = tabela.insertRow();


        const numeros = Array.isArray(valoresLinha)

            ? valoresLinha

            : [valoresLinha];


        for (const valor of numeros) {

            const td = linha.insertCell();

            td.textContent = formatar(valor);

        }

    }


    matriz.appendChild(tabela);

    bloco.appendChild(matriz);


    return bloco;

}


// =========================================
// EXIBIR OS RESULTADOS
// =========================================

async function exibirResultados(dados) {

    const container = elemento("conteudo-resultados");


    // Limpar as equacoes anteriores do MathJax

    if (window.MathJax && MathJax.typesetClear) {

        MathJax.typesetClear([container]);

    }


    container.replaceChildren();


    // =====================================
    // 1. INDICADORES DO AJUSTAMENTO
    // =====================================

    const indicadores = document.createElement("div");

    indicadores.className = "indicadores-ajustamento";


    const variancia = dados["Variância a posteriori"];


    const desvio = variancia != null

        ? Math.sqrt(variancia)

        : null;


    const listaIndicadores = [

        [

            "Variância a posteriori",

            "\\hat{\\sigma}_0^2",

            variancia

        ],

        [

            "Desvio-padrão a posteriori",

            "\\hat{\\sigma}_0",

            desvio

        ],

        [

            "Soma ponderada dos resíduos",

            "V^TPV",

            dados["VtPV"]

        ]

    ];


    for (const item of listaIndicadores) {

        const bloco = document.createElement("div");

        bloco.className = "indicador";


        const titulo = document.createElement("p");

        titulo.textContent = item[0];


        const formula = document.createElement("div");

        formula.textContent = "\\(" + item[1] + "\\)";


        const valor = document.createElement("strong");

        valor.textContent = formatar(item[2]);


        bloco.appendChild(titulo);

        bloco.appendChild(formula);

        bloco.appendChild(valor);


        indicadores.appendChild(bloco);

    }


    container.appendChild(indicadores);


    // =====================================
    // 2. DESENVOLVIMENTO DO AJUSTAMENTO
    // =====================================

    const tituloDesenvolvimento =

        document.createElement("h2");


    tituloDesenvolvimento.textContent =

        "Desenvolvimento do ajustamento";


    tituloDesenvolvimento.className =

        "titulo-desenvolvimento";


    container.appendChild(tituloDesenvolvimento);


    // Recuperar a matriz normal inversa

    const normalInversa =

        dados["Matriz normal inversa"] ??

        dados["Matriz cofatora Q_Xa"];


    // Ordem das equacoes

    const etapas = [

        [

            "01. Vetor das discrepâncias",

            "L = L_b - L_0",

            dados["Vetor L"]

        ],

        [

            "02. Matriz transposta",

            "A^T",

            dados["Matriz transposta de A"]

        ],

        [

            "03. Matriz normal",

            "N = A^T P A",

            dados["Matriz normal N"]

        ],

        [

            "04. Vetor dos termos independentes",

            "U = A^T P L",

            dados["Vetor U"]

        ],

        [

            "05. Inversa da matriz normal",

            "N^{-1} = (A^T P A)^{-1}",

            normalInversa

        ]

    ];


    const desenvolvimento = document.createElement("div");

    desenvolvimento.className = "desenvolvimento-ajustamento";


    for (const etapa of etapas) {

        desenvolvimento.appendChild(

            criarResultado(

                etapa[0],

                etapa[1],

                etapa[2]

            )

        );

    }


    container.appendChild(desenvolvimento);


    // Equacoes das correcoes e dos parametros

    const nota = document.createElement("div");

    nota.className = "nota-calculo";


    nota.textContent =

        "Calculam-se as correções por " +

        "\\(\\Delta X = N^{-1}U\\) " +

        "e os parâmetros ajustados por " +

        "\\(X_a = X_0 + \\Delta X\\). " +

        "Seus valores são apresentados no resultado final.";


    container.appendChild(nota);


    // =====================================
    // RESIDUOS E OBSERVACOES AJUSTADAS
    // =====================================

    const residuos = document.createElement("div");

    residuos.className = "desenvolvimento-ajustamento";


    residuos.appendChild(

        criarResultado(

            "06. Vetor dos resíduos",

            "V = A\\Delta X - L",

            dados["Vetor de resíduos V"]

        )

    );


    residuos.appendChild(

        criarResultado(

            "07. Observações ajustadas",

            "L_a = L_b + V",

            dados["Observações ajustadas La"]

        )

    );


    container.appendChild(residuos);


    // =====================================
    // CALCULO DA VARIANCIA A POSTERIORI
    // =====================================

    const formulaVariancia = document.createElement("div");

    formulaVariancia.className = "nota-calculo";


    formulaVariancia.textContent =

        "\\[\\hat{\\sigma}_0^2 = " +

        "\\frac{V^TPV}{n-u}\\]";


    container.appendChild(formulaVariancia);


    // =====================================
    // 3. RESULTADO FINAL
    // =====================================

    const divisoria = document.createElement("hr");

    divisoria.className = "divisoria-resultado";


    container.appendChild(divisoria);


    const tituloFinal = document.createElement("h2");

    tituloFinal.textContent = "Resultado";

    tituloFinal.className = "titulo-resultado-final";


    container.appendChild(tituloFinal);


    // =====================================
    // CORRECOES E PARAMETROS AJUSTADOS
    // =====================================

    const parametros = document.createElement("div");

    parametros.className = "grupo-resultado-final";


    parametros.appendChild(

        criarResultado(

            "Correções dos parâmetros",

            "\\Delta X = N^{-1}U",

            dados["Vetor de correções dX"]

        )

    );


    parametros.appendChild(

        criarResultado(

            "Parâmetros ajustados",

            "X_a = X_0 + \\Delta X",

            dados["Parâmetros ajustados Xa"]

        )

    );


    container.appendChild(parametros);


    // =====================================
    // MATRIZ DE VARIANCIA E COVARIANCIA
    // =====================================

    const mvc = dados["MVC dos parâmetros"];


    const blocoMVC = document.createElement("div");

    blocoMVC.className = "grupo-resultado-final";


    blocoMVC.appendChild(

        criarResultado(

            "Matriz de variância e covariância",

            "\\Sigma_{X_a} = \\hat{\\sigma}_0^2 N^{-1}",

            mvc

        )

    );


    container.appendChild(blocoMVC);


    // =====================================
    // EXTRAIR A DIAGONAL DA MVC
    // =====================================

    let variancias = null;


    if (mvc !== null && mvc !== undefined) {

        variancias = [];


        for (let i = 0; i < mvc.length; i++) {

            variancias.push([mvc[i][i]]);

        }

    }


    // =====================================
    // VARIANCIAS E DESVIOS PADRAO
    // =====================================

    const incertezas = document.createElement("div");

    incertezas.className = "grupo-resultado-final";


    incertezas.appendChild(

        criarResultado(

            "Variâncias dos parâmetros",

            "\\sigma_{X_a}^2 = " +

            "\\operatorname{diag}(\\Sigma_{X_a})",

            variancias

        )

    );


    incertezas.appendChild(

        criarResultado(

            "Desvios-padrão dos parâmetros",

            "\\sigma_{X_i} = " +

            "\\sqrt{(\\Sigma_{X_a})_{ii}}",

            dados["Desvios padrão"]

        )

    );


    container.appendChild(incertezas);


    // =====================================
    // 4. PARAMETROS E NIVEL DE CONFIANCA
    // =====================================

    const resumo = document.createElement("div");

    resumo.className = "resumo-confianca";


    resumo.innerHTML = `

        <h2>Parâmetros ajustados e incertezas</h2>

        <div class="seletor-confianca">

            <label for="nivel-confianca">

                Nível de confiança:

            </label>

            <select id="nivel-confianca">

                <option value="90">90%</option>

                <option value="95" selected>95%</option>

                <option value="99">99%</option>

            </select>

        </div>

        <p id="valor-student"></p>

        <div id="parametros-finais"></div>

        <p id="texto-confianca"></p>

    `;


    container.appendChild(resumo);


    // Recuperar os resultados do Python

    const Xa = dados["Parâmetros ajustados Xa"];

    const desvios = dados["Desvios padrão"];

    const gl = dados["Graus de liberdade"];


    // =====================================
    // CALCULAR INTERVALOS DE CONFIANCA
    // =====================================

    async function atualizarConfianca() {

        const seletor = resumo.querySelector(

            "#nivel-confianca"

        );


        const confianca = Number(seletor.value);


        const area = resumo.querySelector(

            "#parametros-finais"

        );


        const texto = resumo.querySelector(

            "#texto-confianca"

        );


        const student = resumo.querySelector(

            "#valor-student"

        );


        // Limpar as equacoes anteriores

        if (window.MathJax && MathJax.typesetClear) {

            MathJax.typesetClear([area]);

        }


        area.replaceChildren();

        student.textContent = "";

        texto.textContent = "";


        // Verificar os graus de liberdade

        if (gl <= 0 || desvios == null) {

            seletor.disabled = true;


            texto.textContent =

                "Não é possível estimar intervalos " +

                "de confiança sem redundância.";


            // Mostrar os parametros sem incertezas

            for (let i = 0; i < Xa.length; i++) {

                const parametro = document.createElement("div");

                parametro.className = "parametro-final";


                parametro.textContent =

                    "\\(X_{" + (i + 1) + "} = " +

                    Xa[i][0].toFixed(6) +

                    "\\)";


                area.appendChild(parametro);

            }


            if (window.MathJax && MathJax.typesetPromise) {

                await MathJax.typesetPromise([area]);

            }


            return;

        }


        // Bloquear o seletor durante o calculo

        seletor.disabled = true;


        try {

            // Solicitar o valor critico de Student

            const resposta = await fetch(

                "/api/confianca",

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify({

                        confianca: confianca,

                        gl: gl

                    })

                }

            );


            // Verificar a resposta da API

            if (

                !resposta.headers
                    .get("content-type")
                    ?.includes("application/json")

            ) {

                throw new Error(

                    "API de confiança indisponível. " +

                    "Confira a rota /api/confianca no app.py."

                );

            }


            const resultado = await resposta.json();


            if (!resposta.ok) {

                throw new Error(

                    resultado.erro ||

                    "Erro no cálculo do intervalo de confiança."

                );

            }


            const t_critico = resultado.t_critico;


            // Exibir valor critico de Student

            student.textContent =

                "Valor crítico de Student: " +

                t_critico.toFixed(4);


            // =================================
            // PARAMETROS FINAIS LADO A LADO
            // =================================

            for (let i = 0; i < Xa.length; i++) {

                const valor = Xa[i][0];


                // Margem do intervalo de confianca

                const incerteza = t_critico * desvios[i];


                const parametro = document.createElement("div");

                parametro.className = "parametro-final";


                // Expressao matematica

                parametro.textContent =

                    "\\(X_{" + (i + 1) + "} = " +

                    valor.toFixed(6) +

                    "\\pm " +

                    incerteza.toFixed(6) +

                    "\\)";


                area.appendChild(parametro);

            }


            // Texto explicativo

            texto.textContent =

                "Os parâmetros ajustados são apresentados " +

                "com intervalos de confiança individuais de " +

                confianca + "%, considerando a distribuição " +

                "t de Student e a precisão estimada pelo ajustamento.";


            // Renderizar as equacoes

            if (window.MathJax && MathJax.typesetPromise) {

                await MathJax.typesetPromise([area]);

            }


        } catch (erro) {

            texto.textContent = erro.message;


        } finally {

            seletor.disabled = false;

        }

    }


    // Atualizar o intervalo quando mudar a confianca

    resumo.querySelector("#nivel-confianca")

        .addEventListener("change", atualizarConfianca);


    // =====================================
    // MOSTRAR OS RESULTADOS
    // =====================================

    elemento("resultados").hidden = false;


    // Renderizar as formulas matematicas

    if (window.MathJax && MathJax.typesetPromise) {

        await MathJax.typesetPromise([container]);

    }


    // Calcular inicialmente com 95% de confianca

    await atualizarConfianca();


    // Rolar ate os resultados

    elemento("resultados").scrollIntoView({

        behavior: "smooth"

    });

}


// =========================================
// EVENTOS DOS BOTOES
// =========================================


// GERAR MATRIZES

elemento("gerar").addEventListener(

    "click",

    gerarMatrizes

);


// ALTERAR O TIPO DA MATRIZ DE PESOS

elemento("tipo-P").addEventListener(

    "change",

    function () {

        criarMatriz("P", n, n);

        elemento("resultados").hidden = true;

    }

);


// LIMPAR OS DADOS

elemento("limpar").addEventListener(

    "click",

    function () {

        const nomes = [

            "A",

            "P",

            "Lb",

            "L0",

            "X0",

            "L"

        ];


        for (const nome of nomes) {

            elemento("matriz-" + nome).replaceChildren();

        }


        elemento("erro-calculo").textContent = "";


        gerarMatrizes();

    }

);


// REALIZAR AJUSTAMENTO

elemento("ajustar").addEventListener(

    "click",

    realizarAjustamento

);


// =========================================
// INICIAR A PAGINA
// =========================================

gerarMatrizes();
