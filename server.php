<?php

// Development front controller for PHP's built-in server.
//
// Running the built-in server directly (instead of via `php artisan serve`)
// lets us apply PHP ini directives such as `upload_max_filesize` and
// `upload_tmp_dir` to the actual serving process. Laravel's `serve` command
// spawns a child `php -S` that ignores `-d` flags and strips TMP/TEMP from the
// environment, which breaks file uploads on Windows (UPLOAD_ERR_NO_TMP_DIR).

$publicPath = __DIR__.'/public';

$uri = urldecode(
    parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? ''
);

// Let the built-in server serve existing static files from the public path.
if ($uri !== '/' && file_exists($publicPath.$uri)) {
    return false;
}

require_once $publicPath.'/index.php';
