<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
$u = \App\Models\User::where('email', 'admin@gestion.app')->first();
if ($u) {
    dump("Sante found user");
    $u->password = \Illuminate\Support\Facades\Hash::make('admin1');
    $u->save();
    echo "Sante admin password updated.\n";
} else {
    echo "Sante admin not found.\n";
}
