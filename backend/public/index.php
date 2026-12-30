<?php
declare(strict_types=1);

use Laravel\Lumen\Application;
use Illuminate\Http\Request;

require dirname(__DIR__).'/vendor/autoload.php';
require dirname(__DIR__).'/bootstrap/validate.php';

$app = new Application(dirname(__DIR__));
$app->router->get('/', fn() => response(file_get_contents(__DIR__.'/build/index.html'))
    ->header('Content-Type','text/html; charset=UTF-8'));

function database(): PDO {
    $db = new PDO('sqlite:'.(getenv('FLORIR_DB') ?: dirname(__DIR__).'/storage/planner.sqlite'));
    $db->exec('CREATE TABLE IF NOT EXISTS planner (
        id INTEGER PRIMARY KEY CHECK(id=1), version INTEGER NOT NULL, data TEXT NOT NULL)');
    $db->exec("INSERT OR IGNORE INTO planner VALUES (1,0,'null')");
    return $db;
}

$app->router->get('/api/planner', function () {
    $row = database()->query('SELECT version,data FROM planner WHERE id=1')->fetch(PDO::FETCH_ASSOC);
    return response()->json(['version'=>(int)$row['version'],'data'=>json_decode($row['data'])])
                     ->header('Cache-Control','no-store');
});

$app->router->put('/api/planner', function (Request $request) {
    if (!$request->isJson()) return response()->json(['error'=>'Envie JSON.'],415);
    $body = json_decode($request->getContent());
    if (!is_int($body->version ?? null) || !validPlanner($body->data ?? null)) {
        return response()->json(['error'=>'Confira os dados do planner.'],422);
    }
    // Compare and update in one statement so two open tabs cannot overwrite each other.
    $write = database()->prepare('UPDATE planner SET data=?,version=version+1 WHERE id=1 AND version=?');
    $write->execute([json_encode($body->data,JSON_THROW_ON_ERROR), $body->version]);
    if (!$write->rowCount()) return response()->json(['error'=>'O planner mudou em outra aba. Recarregue a página.'],409);
    return response()->json(['version'=>$body->version+1]);
});
$app->run();
