<?php

// Jalankan dari folder utama proyek, SETELAH semua perintah artisan dan SEBELUM php artisan migrate.
// Script ini hanya mengubah file, tidak menyentuh database.

$root = __DIR__;
$stubs = "$root/mady_stubs";

$order = [
    'create_campuses_table',
    'create_avatars_table',
    'create_majors_table',
    'create_courses_table',
    'create_skills_table',
    'create_learning_styles_table',
    'add_mady_fields_to_users_table',
    'create_user_courses_table',
    'create_user_skills_table',
    'create_user_learning_styles_table',
    'create_user_privacy_settings_table',
    'create_calendar_connections_table',
    'create_friendships_table',
    'create_match_requests_table',
    'create_match_swipes_table',
    'create_rooms_table',
    'create_matches_table',
    'create_room_members_table',
    'create_room_invitations_table',
    'create_messages_table',
    'create_message_reactions_table',
    'create_room_goals_table',
    'create_room_notes_table',
    'create_room_meetings_table',
    'create_study_checkins_table',
    'create_room_streaks_table',
    'create_news_posts_table',
    'create_warning_words_table',
    'create_reports_table',
    'create_feedbacks_table',
    'create_notifications_table',
];

function gagal(string $pesan): never
{
    fwrite(STDERR, "GAGAL: $pesan\nTidak ada file yang diubah.\n");
    exit(1);
}

// 1. Cek semuanya dulu
$files = [];
foreach ($order as $name) {
    $found = glob("$root/database/migrations/*_{$name}.php") ?: [];
    if (count($found) !== 1) {
        gagal("harus ada tepat 1 file untuk {$name}, ditemukan ".count($found).'.');
    }
    $files[$name] = $found[0];
}

$models = glob("$stubs/models/*.php") ?: [];
if (! $models) {
    gagal('folder mady_stubs tidak ditemukan.');
}
foreach ($models as $stub) {
    if (! file_exists("$root/app/Models/".basename($stub))) {
        gagal('model '.basename($stub, '.php').' belum dibuat.');
    }
}

// 2. Cadangkan User.php bawaan (sekali saja)
if (! file_exists("$root/app/Models/User.php.bak")) {
    copy("$root/app/Models/User.php", "$root/app/Models/User.php.bak");
}

// 3. Isi model
foreach ($models as $stub) {
    copy($stub, "$root/app/Models/".basename($stub));
}

// 4. Isi migration dan urutkan sesuai relasi
foreach ($order as $i => $name) {
    $target = sprintf('%s/database/migrations/2026_11_27_%06d_%s.php', $root, $i + 1, $name);
    if (file_exists("$stubs/migrations/{$name}.php")) {
        copy("$stubs/migrations/{$name}.php", $files[$name]);
    }
    rename($files[$name], $target);
}

echo 'Selesai: '.count($order).' migration dan '.count($models)." model terpasang.\n";
