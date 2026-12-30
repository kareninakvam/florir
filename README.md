<div align="center">

# Florir 🎀

**Uma agenda pessoal para escolher as três prioridades do dia, acompanhar hábitos e guardar ideias.**

[Primeiros passos](#primeiros-passos) · [Guia de uso](#guia-de-uso) · [Dados e backup](#dados-e-backup) · [Desenvolvimento](#desenvolvimento)

<img src="./preview.png" alt="Tela Hoje do Florir com calendário, retrato, hábitos, registro de água, prioridades e notas" width="960">

</div>

## Primeiros passos

Para conhecer o Florir, baixe o arquivo [Florir.html](./Florir.html) e abra-o no navegador. Ele funciona offline e já inclui exemplos. No rodapé, escolha **Remover exemplos** para manter só os registros que você criou.

Para usar o planner no dia a dia, recomendo a versão com **SQLite**. Ela guarda os dados em um arquivo que você pode copiar para fazer backup.

| Versão | Onde os dados ficam | O que instalar |
| --- | --- | --- |
| HTML independente | No navegador, associado ao arquivo local | Nada |
| Aplicação local | Em `backend/storage/planner.sqlite` | PHP 8.2 ou superior, PDO SQLite, mbstring e Composer 2 |

> [!IMPORTANT]
> As versões não sincronizam. Se você usa o HTML, trocar de navegador, mover o arquivo ou limpar os dados do navegador pode deixar seus registros inacessíveis.

### Iniciar com SQLite

O frontend já vem compilado. No Linux ou macOS, abra o terminal na raiz do projeto e execute

```bash
bash iniciar.sh
```

Para iniciar manualmente em qualquer sistema, use

```bash
cd backend
composer install --no-dev
php -S 127.0.0.1:8765 -t public
```

Acesse [o Florir no navegador](http://127.0.0.1:8765/). Mantenha o terminal aberto enquanto usa a agenda. Para encerrar, pressione **Ctrl+C**.

## Guia de uso

| Tela | O que fazer |
| --- | --- |
| **Hoje** | Escolha até três tarefas com a estrela. As demais continuam em **Outras tarefas**. Use **+** e **−** ao lado do copo para registrar a água daquele dia. |
| **Calendário** | Escolha uma data para abrir o dia correspondente. Use **Hoje** para voltar à data atual. |
| **Tarefas** | Defina um horário se precisar e filtre por pendentes, prioridades ou concluídas. |
| **Hábitos** | Acompanhe a semana e marque cada dia separadamente. Excluir um hábito também apaga seu histórico. |
| **Notas** | Escreva uma anotação com data e use a busca para encontrá-la depois. |

Clique no texto de uma tarefa, de um hábito ou de uma nota para editar ou excluir. Os formulários gravam as alterações ao clicar em **Salvar**. Os controles de conclusão, prioridade e água salvam a cada clique.

## Dados e backup

- **Backup completo do SQLite** — pare o servidor e copie `backend/storage/planner.sqlite` para um local seguro. Para restaurar, coloque a cópia no mesmo caminho com o servidor parado.
- **Exportação** — a opção **Exportar dados** gera um JSON para consulta. O Florir ainda não importa esse arquivo.
- **Git** — o banco, os logs e o `.env` ficam fora do repositório. O código inclui a ilustração do planner e a captura de tela com dados de exemplo.

> [!CAUTION]
> O Florir foi criado para uso local individual e não tem login. Mantenha o servidor em `127.0.0.1`. Antes de expor a aplicação à internet, revise a autenticação e as dependências. O Composer sinaliza o Lumen 11 como abandonado.

## Desenvolvimento

O frontend usa **React 19, Vite e Tailwind CSS**. A API usa **PHP, Lumen 11 e SQLite**.

| Arquivo | Responsabilidade |
| --- | --- |
| [main.jsx](frontend/src/main.jsx) | Navegação, tarefas, calendário e formulários |
| [Today.jsx](frontend/src/Today.jsx) | Hábitos do dia e controle de água |
| [style.css](frontend/src/style.css) | Tipografia, cores e adaptações para celular |
| [model.js](frontend/src/model.js) | Datas locais, exemplos e persistência |
| [index.php](backend/public/index.php) | Rotas da API e gravação no SQLite |
| [validate.php](backend/bootstrap/validate.php) | Validação dos registros |

### Editar a interface

Com a API em execução, abra outro terminal na raiz do projeto. Use Node.js 22.12 ou superior.

```bash
cd frontend
npm ci
npm run dev
```

Abra o endereço exibido pelo Vite. Ao terminar as alterações, execute em `frontend/`

```bash
npm test
npm run build
```

O build atualiza `backend/public/build/` e `Florir.html`. Inclua os dois no commit para manter as versões alinhadas.

### Verificar a API

Na raiz do projeto, execute `php tests/validacao.php`. O teste usa dados fictícios e não abre o banco pessoal.

A API lê e grava o planner como um documento JSON versionado. `GET /api/planner` retorna os dados e a versão atual. `PUT /api/planner` valida a nova versão e recusa dados inválidos com HTTP 422. Se outra aba já salvou alterações, a API retorna HTTP 409 para evitar sobrescrita. Recarregue a página antes de editar novamente.

---

Inspirado na organização do [Plannie](https://github.com/anadecastrob/plannie). As licenças das fontes e bibliotecas distribuídas estão em [licencas/](licencas/).
