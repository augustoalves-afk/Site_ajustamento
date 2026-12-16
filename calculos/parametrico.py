
import numpy as np


# ==========================================
# VALIDACAO DAS MATRIZES
# ==========================================

def validar_matrizes(A, P, Lb, L0, X0):

    if A.ndim != 2:
        raise ValueError("Matriz A inválida.")

    n, u = A.shape

    if not (1 <= u <= 50 and u <= n <= 100):
        raise ValueError("Dimensões inválidas.")

    if P.shape != (n, n):
        raise ValueError("Dimensão incorreta de P.")

    if Lb.shape != (n, 1):
        raise ValueError("Dimensão incorreta de Lb.")

    if L0.shape != (n, 1):
        raise ValueError("Dimensão incorreta de L0.")

    if X0.shape != (u, 1):
        raise ValueError("Dimensão incorreta de X0.")

    for matriz in [A, P, Lb, L0, X0]:

        if not np.all(np.isfinite(matriz)):
            raise ValueError("Existem valores inválidos.")

    if not np.allclose(P, P.T, rtol=1e-10, atol=1e-12):
        raise ValueError("P deve ser simétrica.")

    if np.any(np.linalg.eigvalsh(P) <= 0):
        raise ValueError("P deve ser positiva definida.")

    if np.linalg.matrix_rank(A) < u:
        raise ValueError("A possui deficiência de posto.")


# ==========================================
# AJUSTAMENTO PELO METODO PARAMETRICO
# ==========================================

def ajustamento_matricial(A, P, Lb, L0, X0):

    # Transformando os dados em matrizes

    A = np.array(A, dtype=float)
    P = np.array(P, dtype=float)

    Lb = np.array(Lb, dtype=float).reshape(-1, 1)
    L0 = np.array(L0, dtype=float).reshape(-1, 1)
    X0 = np.array(X0, dtype=float).reshape(-1, 1)


    # Verificando os dados

    validar_matrizes(A, P, Lb, L0, X0)


    # 1. Número de observações e parâmetros

    n = A.shape[0]
    u = A.shape[1]

    gl = n - u


    # 2. Vetor L

    L = Lb - L0


    # 3. Matriz transposta de A

    At = A.T


    # 4. Matriz normal

    N = At @ P @ A


    # 5. Vetor dos termos independentes

    U = At @ P @ L


    # 6. Matriz normal inversa

    N_inv = np.linalg.inv(N)


    # 7. Vetor de correções

    dX = N_inv @ U


    # 8. Parâmetros ajustados

    Xa = X0 + dX


    # 9. Vetor de resíduos

    V = A @ dX - L


    # 10. Observações ajustadas

    La = Lb + V


    # 11. Produto VtPV

    VtPV = (V.T @ P @ V).item()


    # 12. Variância a posteriori

    if gl > 0:

        sigma0_quad = VtPV / gl

        # Matriz de variância e covariância

        Sigma_Xa = sigma0_quad * N_inv

        # Desvios padrão

        desvios = np.sqrt(np.diag(Sigma_Xa))

    else:

        sigma0_quad = None
        Sigma_Xa = None
        desvios = None


    # ======================================
    # RESULTADOS ENVIADOS PARA O SITE
    # ======================================

    resultado = {

        "Número de observações": n,
        "Número de parâmetros": u,
        "Graus de liberdade": gl,

        "Matriz A": A.tolist(),
        "Matriz P": P.tolist(),

        "Vetor Lb": Lb.tolist(),
        "Vetor L0": L0.tolist(),
        "Vetor L": L.tolist(),

        "Matriz transposta de A": At.tolist(),
        "Matriz normal N": N.tolist(),
        "Matriz normal inversa": N_inv.tolist(),

        "Vetor U": U.tolist(),

        "Vetor de correções dX": dX.tolist(),

        "Parâmetros ajustados Xa": Xa.tolist(),

        "Vetor de resíduos V": V.tolist(),

        "Observações ajustadas La": La.tolist(),

        "VtPV": VtPV,

        "Variância a posteriori": sigma0_quad,

        "Matriz cofatora Q_Xa": N_inv.tolist(),

        "MVC dos parâmetros":
            Sigma_Xa.tolist()
            if Sigma_Xa is not None else None,

        "Desvios padrão":
            desvios.tolist()
            if desvios is not None else None

    }

    return resultado
