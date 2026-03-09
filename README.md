# Agroapp

Aplicativo web com ferramentas agronômicas para:
- cálculo de calagem por saturação por bases
- calibração de pulverizador
- orientador de pontas para pulverização tratorizada de barras

## Stack
- React
- Vite
- CSS puro

## Novo módulo: Orientador de Pontas
O módulo recomenda:
- classe de gotas
- família de ponta
- faixa de pressão sugerida
- vazão alvo por bico
- aviso de clima e deriva
- uso de catálogo do fabricante quando disponível

### Importante
Esta versão funciona em modo genérico quando não há catálogo oficial carregado.
A ponta exata só deve ser indicada com catálogo real do fabricante.
Sempre seguir a bula e a orientação do engenheiro agrônomo responsável.

## Rodar localmente
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```
