# Alternativas de motion (estudo do Reel Dfdc4fRSg9O, 08/11/2026)

Regra dele: um efeito diferente por cena. **Ao escolher o efeito de cada cena, consulte esta tabela** e prefira um que ainda não foi usado no vídeo. Cada arquivo traz parâmetros com números, código JSX testado, pegadinhas e quadros do teste. Os testes foram feitos por script no EffectCraft 0.14 e conferidos só por quadros (nada foi renderizado). Código completo: `efeitos_ref.jsx` (projeto de teste em `~/Developer/artcraft/ref-dfdc4/`).

| Efeito | O que faz | Para que cena serve | Dificuldade | Arquivo |
|---|---|---|---|---|
| Transição: estouro branco para cartão de celular | Cena cheia desfoca e estoura em branco; o mesmo vídeo renasce dentro de um cartão de celular desfocado que assenta com mola. | troca entre depoimento e resultado, antes e depois | Média | `transicao-estouro-para-cartao.md` |
| Texto fantasma: rótulo cinza, frase vermelha e saída borrada esticada | Rótulo cinza fantasma, número e frase vermelha entram desfocados subindo 40 px; saem borrados e esticados 118% em 0,4 s. | número de prova, resultado de cada passo | Fácil | `texto-fantasma-e-numero-borrado.md` |
| Ícones ligados por linha vermelha que escorregam para fora | Dois ícones com etiqueta ligados por linha vermelha que se desenha; o grupo escorrega 560 px e some desfocado. | relação entre dois conceitos, passos de um tutorial | Média | `icones-ligados-por-linha.md` |
| Cartão de perfil que entra desfocado e conta seguidores | Cartão de perfil desfocado que assenta em 0,35 s com contador de seguidores rolando por expressão (ease out cúbico). | prova social, antes e depois de número | Fácil | `cartao-de-perfil-contador.md` |
| Título empilhado em duas linhas, a segunda atrás da cabeça | Duas palavras empilhadas entram com estalo de mola de 0,3 s de intervalo; a segunda fica atrás da cabeça; estrela gira. | abertura de seção, nome do passo, conceito-chave | Média | `titulo-empilhado-atras-da-pessoa.md` |
| Palavra gigante que estala no peito e legenda de uma palavra por vez | Palavra gigante estala no peito em 3 quadros enquanto legenda de uma palavra troca a cada 0,3 s. | palavra-chave com pessoa, troca de assunto | Fácil | `palavra-gigante-estalo.md` |

## Para o estilo v2 e para tutorial

Todos são de energia média: não substituem o estalo, o RGB e o SFX do v2, mas oferecem ritmo "limpo" para quando a cena vizinha já tem muita energia. Combine: a transição de cartão abre a seção, o texto fantasma entrega o número, os ícones ligados explicam a relação, o cartão de perfil mostra a prova. Mantenha a identidade do perfil (SF Pro, vermelho da marca).

## O que a referência faz e não está aqui

- Mão filmada mostrando uma tela (câmera na mão): é gravação real, não motion.
- Fundo da pessoa com zoom de punch-in e pessoa em vídeo: é corte de talking head (skill motion-vox).
- Oclusão do texto pela mão da pessoa: exige recorte por quadro (rembg ou roto), fora do EffectCraft.
- Legenda palavra por palavra por cima da camisa: já existe (v2), com corte seco.
