<?php

namespace Database\Seeders;

use App\Models\Avatar;
use App\Models\Course;
use App\Models\LearningStyle;
use App\Models\Major;
use App\Models\Skill;
use Illuminate\Database\Seeder;

/** Aman dijalankan berulang kali: data yang sudah ada tidak digandakan. */
class MasterDataSeeder extends Seeder
{
    private const AVATARS = ['strawberry', 'lemon', 'apple', 'watermelon', 'peach', 'pineapple'];

    public function run(): void
    {
        $data = require __DIR__.'/data/master.php';

        foreach ($data['majors'] as $cluster => $names) {
            foreach ($names as $name) {
                Major::updateOrCreate(['name' => $name], ['cluster' => $cluster]);
            }
        }

        foreach ($data['courses'] as $cluster => $names) {
            foreach ($names as $name) {
                Course::updateOrCreate(['name' => $name], ['cluster' => $cluster, 'created_by' => null]);
            }
        }

        foreach ($data['skills'] as $name) {
            Skill::updateOrCreate(['name' => $name], ['created_by' => null]);
        }

        foreach ($data['learning_styles'] as $name) {
            LearningStyle::firstOrCreate(['name' => $name]);
        }

        foreach (self::AVATARS as $code) {
            Avatar::updateOrCreate(
                ['code' => $code],
                ['name' => ucfirst($code), 'image_path' => "/img/avatar/{$code}.svg"],
            );
        }
    }
}
