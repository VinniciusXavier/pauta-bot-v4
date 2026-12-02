# Etapa 1: referências de estilo e identidade visual do cliente

Esta etapa vem antes do roteiro. O estilo do vídeo não é escolhido de uma lista: ele sai de **3 vídeos
de referência** que o designer envia, combinados com a **identidade visual do cliente**.

Regra de divisão:
- **Os vídeos de referência definem** movimento, ritmo, composição, transições, tratamento do texto e som.
- **A identidade do cliente define** cores, fontes, logo, elementos gráficos e o que a marca proíbe.
- Quando os dois discordam (a referência usa azul e a marca é vermelha), **vale a marca**.

## 1. O que pedir ao designer

Peça tudo em uma mensagem só, antes de qualquer outra coisa:

**A. Três vídeos de referência de estilo**
- Arquivo (`.mp4` ou `.mov`) ou link. Se vier link, baixe o vídeo para `estilo/referencias/`.
- Para cada vídeo, uma frase dizendo o que ele quer daquele vídeo: o ritmo, a tipografia, uma transição, a cor, o som.
- Se vierem menos de três, peça os que faltam. Não deduza o estilo sozinho e não complete com referência sua.

**B. Identidade visual do cliente**
- O manual de marca (PDF), se existir.
- Sem manual: logo em vetor ou PNG com fundo transparente (versão clara e escura), cores em hex, nomes ou arquivos das fontes, elementos gráficos da marca e fotos oficiais.
- Peças já publicadas pelo cliente ajudam a ver a marca em uso.

Guarde o que chegar em:

```
estilo/
  referencias/ref-1.mp4  ref-2.mp4  ref-3.mp4
  marca/                 manual, logos, fontes, elementos
```

## 2. Estudar cada vídeo de referência

Para cada um dos três:

```bash
python3 ferramentas/quadros_referencia.py estilo/referencias/ref-1.mp4 estilo/quadros/ref-1
```

Sai uma pasta com:
- `estrutura-NN.png`: quadros a 4 por segundo, com o segundo escrito em cada um. Mostra a estrutura do vídeo.
- `troca-<segundo>.png`: 15 quadros por segundo em volta de cada troca de cena. Mostra como a transição acontece.
- `resumo.json`: duração, formato, segundo de cada troca e cortes por minuto.

**Abra e olhe todas as folhas.** Depois escreva `estilo/referencias.md`, com um bloco por vídeo:

| Campo | O que anotar |
|---|---|
| Pedido do designer | A frase que ele mandou sobre este vídeo |
| Estrutura | O que acontece em cada trecho, com segundos |
| Ritmo | Cortes por minuto, duração média da cena, onde acelera e onde para |
| Texto | Como a palavra entra, como sai, quanto fica na tela, tamanho relativo, alinhamento |
| Destaque | Como uma palavra é destacada: cor, peso, brilho, tamanho |
| Transições | Tipo de cada troca, duração em quadros, o que liga uma cena à outra |
| Câmera | Parada, zoom contínuo, voo entre cenas, tremida |
| Composição | Onde fica o texto, onde fica a imagem, quanto de área vazia |
| Elementos | Ícones, fotos, recortes, cartões, molduras, números animados |
| Movimento | Mola com quique, ease in-out, linear; com exemplos e segundos |
| Efeitos para copiar | Lista com o segundo de cada um |

O som não aparece nos quadros. Se houver chave do Gemini, rode também
`ferramentas/analisar_referencias.py estilo/referencias estilo/analise` para descrever trilha e efeitos
sonoros. Sem chave, pergunte ao designer como é o som das referências.

## 3. Ler a identidade visual

Leia o manual inteiro (ou os arquivos enviados) e grave `estilo/marca.json`:

```json
{
  "cliente": "Nome do cliente",
  "cores": {
    "fundo": "#0B0B0C",
    "texto": "#FFFFFF",
    "destaque": "#DF121B",
    "apoio": ["#AF1116", "#FF4820"]
  },
  "fontes": {
    "titulo": {"familia": "Nome da fonte", "peso": "Bold", "caixa": "alta"},
    "corpo": {"familia": "Nome da fonte", "peso": "Regular"}
  },
  "logo": {
    "fundo_escuro": "estilo/marca/logo-branco.png",
    "fundo_claro": "estilo/marca/logo-preto.png",
    "area_de_respiro": "altura da letra inicial em volta de todo o logo"
  },
  "elementos": ["descrição de cada elemento gráfico da marca e o arquivo"],
  "proibido": ["o que o manual proíbe: deformar o logo, cor fora da paleta, etc."]
}
```

Antes de seguir:
- Confira se cada fonte está instalada (`fc-list | grep -i "nome"` ou `system_profiler SPFontsDataType`). Se não estiver, peça o arquivo. **Não troque a fonte por uma parecida sem avisar.**
- Cor só entra no `marca.json` se estiver no manual ou se o designer confirmar. Não tire cor de captura de tela sem dizer que fez isso.
- O logo entra sempre como arquivo. Nunca redesenhe nem gere o logo.

## 4. Juntar: a ficha de estilo do projeto

Escreva `estilo/ESTILO.md`. É o documento que substitui a escolha de estilo e que vale para o projeto inteiro:

1. **Vale para o vídeo todo.** O que aparece nas três referências (por exemplo: texto entra palavra por palavra, cena dura cerca de 2 s, transição por câmera).
2. **Opções.** O que aparece em uma referência só e o designer pediu.
3. **Fora.** O que as referências fazem e a marca proíbe, ou o que o designer disse que não quer.
4. **Marca aplicada.** Fundo, cor do texto, cor do destaque, fontes de título e corpo, onde o logo entra.
5. **Tabela de efeitos.** Cada efeito anotado nas referências ligado ao `efeito_id` mais próximo do `catalogo_efeitos.json` e à receita em `referencias/`. O que não existir no catálogo entra como "efeito novo" e precisa ser escrito e testado.
6. **Números.** Duração-alvo, cortes por minuto, tempo de entrada e saída do texto, formato (9:16 ou 16:9).

## 5. Quadro de estilo: aprovar antes do roteiro

Monte no EffectCraft três quadros parados com a marca aplicada e o tratamento das referências:
1. Um título.
2. Uma cena de texto com uma palavra em destaque.
3. Uma cena com o logo do cliente.

Tire a folha com `ferramentas/folha.py` e mostre ao designer ao lado dos quadros das referências.
Ele aprova ou corrige. **Só depois da aprovação comece o roteiro.**

## Trava

Não escreva roteiro, não gere voz e não anime enquanto não existirem:
- `estilo/referencias.md` com os três vídeos analisados;
- `estilo/marca.json` com cores, fontes e logo conferidos;
- `estilo/ESTILO.md`;
- a aprovação do quadro de estilo pelo designer.
