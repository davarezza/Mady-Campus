<?php

use App\Providers\AppServiceProvider;

return array_merge([
    AppServiceProvider::class,
], class_exists(App\DevTools\DevToolsServiceProvider::class)
    ? [App\DevTools\DevToolsServiceProvider::class]
    : []);
