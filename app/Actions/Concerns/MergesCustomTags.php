<?php

namespace App\Actions\Concerns;

use App\Models\Course;
use App\Models\Skill;
use App\Models\User;

trait MergesCustomTags
{
    /**
     * Menggabungkan id pilihan dengan nama tambahan pengguna. Nama yang sudah ada dipakai ulang.
     *
     * @param class-string<Skill|Course> $model
     */
    private function mergeCustom(string $model, User $user, array $ids, array $names): array
    {
        foreach ($names as $name) {
            $ids[] = $model::firstOrCreate(['name' => $name], ['created_by' => $user->id])->id;
        }

        return array_values(array_unique($ids));
    }
}
