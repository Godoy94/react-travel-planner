# 🧭 Rota Viva · Planejador de viagens

Aplicação web para planejar viagens de ponta a ponta: crie a viagem com destino, datas e orçamento, monte o **roteiro dia a dia com arrastar e soltar**, acompanhe os **gastos por categoria em um gráfico comparado ao orçamento**, marque a **checklist de bagagem** e converta valores com **cotações reais de câmbio**. Funciona offline como **PWA instalável**, em **português e inglês**, e salva tudo no navegador.

![Tela de gastos do Rota Viva com gráfico por categoria e resumo do orçamento](docs/screenshot.png)

## ✨ Funcionalidades

- **Viagens**: cadastro e edição com formulário validado (React Hook Form + Zod): nome, destino, datas de ida e volta (volta não pode ser antes da ida, máximo de 60 dias), orçamento e moeda. Busca por nome ou destino e status "faltam X dias / em andamento / concluída".
- **Roteiro por dia**: abas com cada dia da viagem e atividades com horário e local. Reordenação por **drag-and-drop** (dnd-kit) com mouse, toque **e teclado** (Espaço + setas), além de botões ↑/↓ e anúncios para leitores de tela.
- **Controle de gastos**: lançamentos por categoria (hospedagem, transporte, alimentação, passeios, compras, outros), resumo de gasto/disponível, alerta a partir de 80% e aviso de orçamento estourado. **Gráfico de barras em SVG** feito à mão, com linha do orçamento e tabela equivalente para leitores de tela.
- **Checklist de bagagem**: itens com progresso, sugestão de itens essenciais (sem duplicar) e comemoração quando tudo está pronto.
- **Conversor de moedas**: cotações da API pública e gratuita [open.er-api.com](https://www.exchangerate-api.com/docs/free) (sem chave). Se a API falhar ou estiver offline, usa **cotações mock** e avisa o usuário.
- **i18n pt-BR / en**: troca de idioma no topo, salva a preferência e atualiza `<html lang>`. Datas, moedas e percentuais formatados com `Intl` no idioma ativo.
- **PWA**: manifest, ícones (inclusive *maskable*) e service worker com cache do app shell, então o app pode ser instalado e aberto offline.
- **Persistência local**: estado global com Zustand + `persist` no `localStorage`. No primeiro acesso aparece uma viagem de exemplo.
- **Acessibilidade**: link "pular para o conteúdo", abas no padrão WAI-ARIA (setas, Home, End), erros ligados aos campos com `aria-describedby`, `aria-invalid`, regiões `aria-live`, foco visível e respeito a `prefers-reduced-motion`.

## 🛠️ Stack

- React 18 + TypeScript + Vite
- React Router 6 (rotas `/`, `/viagens/nova`, `/viagens/:id`, `/viagens/:id/editar`, `/cambio`)
- Zustand (estado global + persistência)
- dnd-kit (drag-and-drop acessível)
- React Hook Form + Zod (formulários e validação)
- i18next + react-i18next (internacionalização)
- Vitest + Testing Library (testes unitários e de componentes)
- ESLint (typescript-eslint, react-hooks)
- GitHub Actions (lint, testes e build no Node 20)

## 📁 Estrutura de pastas

```
src/
├── components/     # UI: formulário, roteiro (drag-and-drop), gastos, gráfico, bagagem, câmbio, abas
├── pages/          # Páginas ligadas às rotas
├── hooks/          # useRates, useLocale, useOnlineStatus, useDocumentTitle
├── services/       # currency.ts: API de câmbio com timeout e fallback mock
├── store/          # useTripStore (Zustand + persist)
├── i18n/           # Configuração do i18next e traduções pt-BR / en
├── utils/          # Datas, dinheiro, orçamento, validação (Zod), listas
├── data/           # Viagem de exemplo
├── types/          # Tipos do domínio
└── test/           # Setup e helpers de teste
public/
├── manifest.webmanifest, sw.js, ícones   # PWA
```

## ▶️ Como rodar

Pré-requisito: Node.js 20+.

```bash
npm install
npm run dev      # ambiente de desenvolvimento em http://localhost:5173
npm test         # testes (Vitest, modo não interativo)
npm run lint     # ESLint
npm run build    # build de produção em dist/
npm run preview  # serve o build (o service worker só é registrado em produção)
```

Nenhuma chave de API é necessária.

## 🧪 Testes

64 testes cobrindo regras de datas, orçamento e validação, serviço de câmbio (sucesso, erro HTTP, resposta inválida e fallback offline), store, i18n (paridade de chaves entre idiomas e plural) e componentes: formulário, roteiro (reordenação e alça de arrastar acessível), gastos, bagagem, conversor, abas por teclado e fluxos completos de criar, editar e excluir viagem.

## 📸 Mais telas

| Roteiro com drag-and-drop | Checklist de bagagem |
|---|---|
| ![Roteiro](docs/roteiro.png) | ![Bagagem](docs/bagagem.png) |

| Conversor (em inglês) | Celular |
|---|---|
| ![Conversor de moedas em inglês](docs/cambio-en.png) | ![Versão mobile](docs/mobile.png) |

---

Feito por [Gustavo Godoy](https://www.linkedin.com/in/gustavogodoy1994/).
