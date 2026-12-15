# Agroapp

Aplicativo web com ferramentas agronômicas para:
- cálculo de calagem por saturação por bases
- calibração de pulverizador
- orientador de pontas para pulverização tratorizada de barras
- distribuição de adubo em linha ou a lanço
- distribuição de sementes por linha

## Teste de distribuição

Informe a distância percorrida em metros. O valor inicial de 50 m pode ser alterado.
Os exemplos nos campos não são recomendações de dose. Para os decimais, use vírgula
ou ponto. Nas contagens, digite números inteiros, como 60000 ou 60.000.

- **Adubo em linha** — dose em kg/ha × espaçamento em metros × distância em metros ÷ 10 resulta em gramas por linha.
- **Adubo a lanço** — dose em kg/ha × largura efetiva em metros × distância em metros ÷ 10000 resulta em kg para toda a máquina.
- **Sementes** — a população de plantas por hectare dividida pela fração de germinação fornece as sementes por hectare. Se a dose já estiver ajustada, use a opção Sementes/ha. Multiplique a dose pelo espaçamento em metros e divida por 10000 para obter sementes por metro de linha.
- **Peso** — sementes/ha × peso de mil sementes em gramas ÷ 1000000 resulta em kg/ha.

A comparação da coleta usa a meta antes do arredondamento. Ela mostra a diferença percentual em relação à meta.

Referência para distribuição em linha e germinação — [Manual da Embrapa, seção 8](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/553679/1/silva01.pdf#page=53).

Execute os testes com `node --test tests/distribution.test.js`.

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
