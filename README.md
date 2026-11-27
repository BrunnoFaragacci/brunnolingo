# Brunnolingo

Site para aprender inglês com lições curtas, em português.

**Acesse:** https://brunnofaragacci.github.io/brunnolingo/

## Recursos

- Temas de interesse: Inglês geral (12 unidades), Pokémon (4) e Investimentos (4).
- Três níveis de dificuldade: fácil, médio e difícil.
- Exercícios de vocabulário, pares, tradução, escuta, ditado, lacuna, escrita e fala.
- Login com usuário e senha, com o progresso sincronizado entre aparelhos.
- Personagem personalizável e loja de itens comprados com as moedas do jogo.
- Corações, XP, ofensiva diária, missões, conquistas e ranking semanal simulado.
- Revisão de erros e de palavras fracas.
- Tema claro e escuro, instalação no celular e funcionamento sem internet.

## Observações

- Não há recuperação de senha: as contas não usam e-mail.
- Sem conta, o progresso fica somente no navegador.
- O áudio usa as vozes em inglês do próprio aparelho.
- O exercício de fala depende do reconhecimento de voz do navegador (Chrome, Edge ou Safari) e de conexão com a internet.

## Manutenção

O conteúdo fica em `js/curso.js` (geral) e `js/temas.js` (temas). Após alterar, execute:

```
node testes/validar.js
```

O banco e a função de cadastro estão em `supabase/`. A chave presente em `js/conta.js` é pública; o acesso aos dados é restringido pelas regras (RLS) do banco.

Projeto de estudo pessoal, sem vínculo com o Duolingo, a Nintendo ou a The Pokémon Company.
