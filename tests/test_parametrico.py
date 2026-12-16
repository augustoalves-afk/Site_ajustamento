
from calculos.parametrico import ajustamento_matricial

# Matriz A
A = [
    [1, 0],
    [0, 1],
    [1, 1]
]

# Matriz de pesos
P = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1]
]

# Observações brutas
Lb = [
    [10.02],
    [20.01],
    [30.04]
]

# Observações calculadas
L0 = [
    [10],
    [20],
    [30]
]

# Parâmetros aproximados
X0 = [
    [10],
    [20]
]

# Realizando o ajustamento
resultado = ajustamento_matricial(
    A, P, Lb, L0, X0
)

# Imprimindo os resultados
for nome, valor in resultado.items():

    print("\n", nome)
    print(valor)
