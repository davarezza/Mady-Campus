<?php

namespace App\Http\Controllers;

use App\Actions\CompleteProfile;
use App\Http\Requests\Profile\SetupProfileRequest;
use App\Models\Avatar;
use App\Models\Course;
use App\Models\LearningStyle;
use App\Models\Major;
use App\Models\Skill;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    // Mata kuliah yang langsung tampil sebagai chip; sisanya muncul lewat pencarian
    private const FEATURED_COURSES = [
        'Kalkulus I & II', 'Aljabar Linear', 'Fisika Dasar', 'Kimia Dasar & Organik',
        'Algoritma & Pemrograman', 'Ekonomi Mikro', 'Akuntansi Keuangan',
        'Manajemen Pemasaran', 'Metodologi Penelitian Sosial', 'Sosiologi Dasar',
    ];

    public function setup(Request $request): Response|RedirectResponse
    {
        if ($request->user()->profile_completed_at) {
            return redirect()->route('home');
        }

        return Inertia::render('Onboarding/Setup', [
            'defaultName' => $request->user()->name ?? '',
            'avatars' => Avatar::orderBy('id')->get(['id', 'code', 'name', 'image_path']),
            'majors' => Major::orderBy('name')->get(['id', 'name']),
            'courses' => Course::official()->orderBy('name')->get(['id', 'name']),
            'featuredCourses' => self::FEATURED_COURSES,
            'skills' => Skill::official()->orderBy('id')->get(['id', 'name']),
            'learningStyles' => LearningStyle::orderBy('id')->get(['id', 'name']),
            'mbtiTypes' => SetupProfileRequest::MBTI_TYPES,
        ]);
    }

    public function store(SetupProfileRequest $request, CompleteProfile $completeProfile): RedirectResponse
    {
        // cegah endpoint onboarding dipakai untuk mengganti username berulang kali
        if (! $request->user()->profile_completed_at) {
            $completeProfile->handle($request->user(), $request->validated());
        }

        return redirect()->route('home');
    }
}
