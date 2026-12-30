<?php
require __DIR__.'/../backend/bootstrap/validate.php';
$data = (object)['tasks'=>[], 'notes'=>[], 'habits'=>[]];
if (!validPlanner($data)) throw new Exception('Planner vazio inválido');
$data->tasks[] = (object)['id'=>'a','text'=>'Ler','date'=>'2027-01-01','done'=>false,'star'=>true,'time'=>'09:15'];
if (!validPlanner($data)) throw new Exception('Tarefa válida rejeitada');
$data->tasks[0]->time='24:05';
if (validPlanner($data)) throw new Exception('Horário inválido aceito');
$data->tasks[0]->time='';
$data->habits[]=(object)['id'=>'b','text'=>'Caminhar','days'=>['2027-02-29']];
if (validPlanner($data)) throw new Exception('Data inválida aceita');
$data->habits[0]->days=['2028-02-29'];
if (!validPlanner($data)) throw new Exception('Ano bissexto rejeitado');
$data->notes[]=(object)['id'=>'a','text'=>'Nota','date'=>'2026-12-31'];
if (validPlanner($data)) throw new Exception('ID repetido aceito');
echo "Validações aprovadas.\n";
