<?php

namespace Database\Seeders;

use App\Models\Campus;
use Illuminate\Database\Seeder;

class CampusSeeder extends Seeder
{
    public function run(): void
    {
        // Data contoh. Ganti dengan nama dan domain email kampus yang sebenarnya.
        Campus::updateOrCreate(
            ['email_domain' => 'campus.ac.id'],
            ['name' => 'Demo Campus'],
        );
    }
}
