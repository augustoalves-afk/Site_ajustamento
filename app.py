
from flask import Flask, render_template, request, jsonify
from scipy.stats import t

from calculos.parametrico import ajustamento_matricial


app = Flask(__name__)


# =========================================
# PAGINA INICIAL
# =========================================

@app.route("/")
def inicio():

    return render_template("index.html")


# =========================================
# MODELO MATEMATICO
# =========================================

@app.route("/parametrico/matematico")
def matematico():

    return render_template(
        "parametrico/matematico.html"
    )


# =========================================
# ENTRADA MATRICIAL
# =========================================

@app.route("/parametrico/matricial")
def matricial():

    return render_template(
        "parametrico/matricial.html"
    )


# =========================================
# PROCESSAMENTO DO AJUSTAMENTO
# =========================================

@app.route("/api/parametrico/matricial", methods=["POST"])
def calcular_matricial():

    try:

        # Receber os dados

        dados = request.get_json()

        A = dados["A"]
        P = dados["P"]
        Lb = dados["Lb"]
        L0 = dados["L0"]
        X0 = dados["X0"]


        # Realizar o ajustamento

        resultado = ajustamento_matricial(
            A, P, Lb, L0, X0
        )


        # Enviar os resultados

        return jsonify(resultado)


    except Exception as erro:

        return jsonify({"erro": str(erro)}), 400


# =========================================
# INTERVALO DE CONFIANCA
# =========================================

@app.route("/api/confianca", methods=["POST"])
def calcular_confianca():

    try:

        # Receber os dados

        dados = request.get_json()

        confianca = float(dados["confianca"])

        gl = int(dados["gl"])


        # Validar os valores

        if not 0 < confianca < 100:

            raise ValueError(
                "Nível de confiança inválido."
            )

        if gl <= 0:

            raise ValueError(
                "Não existem graus de liberdade."
            )


        # Nivel de significancia

        alfa = 1 - confianca / 100


        # Valor critico de Student

        t_critico = t.ppf(1 - alfa / 2, gl)


        # Enviar o resultado

        return jsonify({

            "t_critico": float(t_critico)

        })


    except Exception as erro:

        return jsonify({"erro": str(erro)}), 400


# =========================================
# INICIAR O SERVIDOR
# =========================================

if __name__ == "__main__":

    app.run(debug=True)
