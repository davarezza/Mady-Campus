<?php

namespace App\Services\Matching;

/**
 * Perhitungan murni tanpa database agar mudah diuji.
 *
 * Filter yang dipilih pengguna menentukan siapa yang lolos dan apa yang dinilai.
 * course, field, distance, dan schedule bersifat wajib; skills minimal satu cocok;
 * learning_style hanya memengaruhi skor.
 */
class MatchScorer
{
    /** @return array{score:int, breakdown:array<string,int>, distance:?int}|null null berarti tidak lolos filter */
    public function score(array $viewer, array $candidate): ?array
    {
        $weights = array_intersect_key(MatchRules::weights($viewer['role']), array_flip($viewer['use']));

        if ($weights === []) {
            return null;
        }

        $breakdown = [];
        $distance = null;
        $total = 0.0;

        foreach ($weights as $criterion => $weight) {
            if ($criterion === 'distance') {
                $distance = $this->distance($viewer, $candidate);
                $limit = min($viewer['radius'], $candidate['radius']);
                $ratio = $distance !== null && $distance <= $limit ? 1 - 0.5 * ($distance / $limit) : null;
            } else {
                $ratio = match ($criterion) {
                    'course' => $viewer['course_id'] && $viewer['course_id'] === $candidate['course_id'] ? 1.0 : null,
                    'field' => mb_strtolower($viewer['topic']) === mb_strtolower($candidate['topic']) ? 1.0 : null,
                    'schedule' => $this->scheduleOverlap($viewer, $candidate) ?: null,
                    'skills' => $this->coverage($viewer['needed_skill_ids'], $candidate['user_skill_ids']) ?: null,
                    'learning_style' => $this->coverage($viewer['preferred_style_ids'], $candidate['user_style_ids']),
                };
            }

            if ($ratio === null) {
                return null;
            }

            $breakdown[$criterion] = (int) round($ratio * 100);
            $total += $ratio * $weight;
        }

        return [
            'score' => (int) round($total / array_sum($weights) * 100),
            'breakdown' => $breakdown,
            'distance' => $distance,
        ];
    }

    /** Jarak garis lurus dalam meter (haversine). */
    public function distance(array $a, array $b): ?int
    {
        if (! isset($a['lat'], $a['lng'], $b['lat'], $b['lng'])) {
            return null;
        }

        $latDelta = deg2rad($b['lat'] - $a['lat']);
        $lngDelta = deg2rad($b['lng'] - $a['lng']);
        $h = sin($latDelta / 2) ** 2 + cos(deg2rad($a['lat'])) * cos(deg2rad($b['lat'])) * sin($lngDelta / 2) ** 2;

        return (int) round(2 * 6_371_000 * asin(min(1.0, sqrt($h))));
    }

    private function scheduleOverlap(array $a, array $b): float
    {
        $overlap = min($a['starts_at'] + $a['duration'] * 60, $b['starts_at'] + $b['duration'] * 60)
            - max($a['starts_at'], $b['starts_at']);

        return max(0, $overlap) / (min($a['duration'], $b['duration']) * 60);
    }

    private function coverage(array $wanted, array $owned): float
    {
        return $wanted === [] ? 0.0 : count(array_intersect($wanted, $owned)) / count($wanted);
    }
}
