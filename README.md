# Florir

Planner pessoal em português. A tela Hoje reúne hábitos, água, prioridades e notas. Selecione uma data pelas setas ou pelo calendário. A aba Hábitos permite revisar a semana. Os controles de água registram copos por data. O desenho do copo enche em oito etapas, e o contador continua após oito. Clique no texto de um item para editar ou excluir. A estrela marca prioridades. Os hábitos se repetem diariamente. Excluir um hábito apaga também suas marcações.

## Para experimentar
Abra Florir.html diretamente no navegador. Não requer instalação. Remover exemplos, no rodapé, descarta os registros de demonstração. Os registros novos continuam salvos. Manter exemplos transforma os exemplos em dados normais.

O arquivo usa o armazenamento local do navegador. Trocar de navegador, mover o arquivo ou limpar os dados pode fazer seus registros desaparecerem. Para uso diário, prefira a versão SQLite. As duas versões não sincronizam. Exportar dados gera um JSON para consulta, sem importação automática.

## Para rodar a aplicação PHP
Use PHP 8.2 ou superior com PDO SQLite, mbstring e as extensões solicitadas pelo Composer. Instale o Composer 2. O frontend já está compilado. No Linux ou macOS, execute na raiz do projeto

    bash iniciar.sh

Ou em qualquer sistema, execute

    cd backend
    composer install --no-dev
    php -S 127.0.0.1:8765 -t public

Abra http://127.0.0.1:8765 e mantenha o terminal aberto. Ctrl+C encerra o servidor. Para backup, pare o servidor e copie backend/storage/planner.sqlite. Para restaurar, recoloque a cópia nesse caminho com o servidor parado.

Uso local individual, sem login. Não exponha o servidor de desenvolvimento à internet. O Lumen 11 foi mantido por escolha do projeto. O Composer sinaliza o framework como abandonado.

## Para revisar ou modificar
- frontend/src/main.jsx contém as telas e formulários. Today.jsx contém o acompanhamento diário. retrato.png é a imagem fornecida para o planner pessoal. style.css usa Tailwind e CSS. model.js implementa datas, exemplos e persistência.
- backend/public/index.php registra as rotas Lumen GET e PUT /api/planner. Para simplificar, o SQLite armazena um documento JSON com versão. Uma gravação com versão antiga retorna 409. Recarregue a aba antes de tentar de novo. A API valida os dados em backend/bootstrap/validate.php.
- Em frontend, use Node 22.12+ e execute npm ci, npm test e npm run build. O build atualiza backend/public/build e Florir.html. Para trabalhar com recarga automática, inicie primeiro a API e depois npm run dev.
- Na raiz, execute php tests/validacao.php para verificar as regras do backend sem acessar seu banco.
- Mudanças no conteúdo de um formulário só são gravadas ao salvar. Marcações de hábito, conclusão de tarefas e estrelas são gravadas ao clicar.
