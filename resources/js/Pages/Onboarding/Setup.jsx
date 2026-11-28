import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, Lock } from 'lucide-react';
import { useEffect } from 'react';
import Logo from '../../Components/Auth/Logo';
import AvatarPicker from '../../Components/Onboarding/AvatarPicker';
import CalendarCard from '../../Components/Onboarding/CalendarCard';
import Hero from '../../Components/Onboarding/Hero';
import LearningStylePicker from '../../Components/Onboarding/LearningStylePicker';
import MajorSearch from '../../Components/Onboarding/MajorSearch';
import SemesterPicker from '../../Components/Onboarding/SemesterPicker';
import TagPicker from '../../Components/Onboarding/TagPicker';
import UsernameField from '../../Components/Onboarding/UsernameField';
import FieldError from '../../Components/UI/FieldError';
import FieldLabel from '../../Components/UI/FieldLabel';
import TextField from '../../Components/UI/TextField';
import { usePreference } from '../../hooks/usePreference';
import { onboardingText } from '../../lang/onboarding';
import MobileShell from '../../Layouts/MobileShell';

export default function Setup({ defaultName, avatars, majors, courses, featuredCourses, skills, learningStyles, mbtiTypes }) {
    const [locale] = usePreference('mady.locale', 'en');
    const [theme] = usePreference('mady.theme', 'light');
    const t = onboardingText[locale] ?? onboardingText.en;

    const { data, setData, post, processing, errors, hasErrors } = useForm({
        username: '',
        name: defaultName,
        avatar_id: avatars[0]?.id ?? null,
        major_id: null,
        semester: null,
        mbti: '',
        learning_style_ids: [],
        skill_ids: [],
        custom_skills: [],
        course_ids: [],
        custom_courses: [],
    });

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    // error array dikirim Laravel sebagai "skill_ids.0", jadi dicocokkan lewat awalannya
    const errorFor = (...fields) =>
        Object.entries(errors).find(([key]) => fields.includes(key.split('.')[0]))?.[1];

    const toggleLearningStyle = (id) => {
        const ids = data.learning_style_ids;
        setData('learning_style_ids', ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);
    };

    const submit = (event) => {
        event.preventDefault();
        post('/onboarding', {
            preserveScroll: true,
            onError: () =>
                requestAnimationFrame(() =>
                    document.querySelector('[data-error]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
                ),
        });
    };

    return (
        <MobileShell className="bg-canvas px-4 py-5 text-content">
            <Head title={t.title} />

            <header className="mb-5 flex items-center justify-between gap-3">
                <Logo />
                <p className="rounded-lg border-2 border-ink px-3 py-1.5 text-[10px] font-bold tracking-wider uppercase">{t.title}</p>
            </header>

            <main className="overflow-hidden rounded-3xl border-2 border-ink shadow-pop">
                <Hero t={t} avatar={avatars.find((avatar) => avatar.id === data.avatar_id)} />

                <form onSubmit={submit} noValidate className="space-y-8 px-4 py-6">
                    <AvatarPicker title={t.pickAvatar} avatars={avatars} value={data.avatar_id} onChange={(id) => setData('avatar_id', id)} error={errors.avatar_id} />

                    <div className="space-y-5">
                        <UsernameField label={t.username} note={t.usernameNote} value={data.username} onChange={(value) => setData('username', value)} error={errors.username} />
                        <TextField label={t.displayName} autoComplete="name" maxLength={100} value={data.name} onChange={(value) => setData('name', value)} error={errors.name} />
                        <MajorSearch
                            label={t.major}
                            placeholder={t.majorPlaceholder}
                            emptyText={t.majorEmpty}
                            majors={majors}
                            value={data.major_id}
                            // bentuk fungsi agar tidak menimpa perubahan lain
                            onChange={(id) => setData((previous) => ({ ...previous, major_id: id }))}
                            error={errors.major_id}
                        />

                        <div>
                            <div className="mb-2 flex items-center gap-2">
                                <FieldLabel as="label" htmlFor="mbti">MBTI</FieldLabel>
                                <span className="rounded-full bg-mint px-2.5 py-0.5 text-[10px] font-bold text-[#1c2520] uppercase">{t.mbtiBadge}</span>
                            </div>
                            <select id="mbti" value={data.mbti} onChange={(event) => setData('mbti', event.target.value)} className="h-12 w-full rounded-xl border-2 border-ink bg-white px-3 text-[#1c2520]">
                                <option value="">{t.mbtiNone}</option>
                                {mbtiTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                            </select>
                            <FieldError message={errors.mbti} />
                        </div>

                        <SemesterPicker label={t.semester} value={data.semester} onChange={(value) => setData('semester', value)} error={errors.semester} />
                    </div>

                    <LearningStylePicker label={t.learningStyle} hint={t.learningHint} styles={learningStyles} selected={data.learning_style_ids} onToggle={toggleLearningStyle} error={errorFor('learning_style_ids')} />

                    <TagPicker
                        label={t.skills}
                        placeholder={t.addSkill}
                        addLabel={t.add}
                        options={skills}
                        selectedIds={data.skill_ids}
                        customNames={data.custom_skills}
                        onChange={(ids, names) => setData((previous) => ({ ...previous, skill_ids: ids, custom_skills: names }))}
                        error={errorFor('skill_ids', 'custom_skills')}
                    />

                    <TagPicker
                        label={t.courses}
                        placeholder={t.addCourse}
                        addLabel={t.add}
                        options={courses}
                        featured={featuredCourses}
                        selectedIds={data.course_ids}
                        customNames={data.custom_courses}
                        onChange={(ids, names) => setData((previous) => ({ ...previous, course_ids: ids, custom_courses: names }))}
                        error={errorFor('course_ids', 'custom_courses')}
                    />

                    <CalendarCard t={t} />

                    <div className="space-y-4 border-t-2 border-dashed border-ink/25 pt-6">
                        <p className="flex gap-2 text-sm font-bold text-muted">
                            <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                            {t.visibility}
                        </p>

                        {hasErrors && <p role="alert" className="text-sm font-bold text-red-700 dark:text-red-300">{t.fixErrors}</p>}

                        <button type="submit" disabled={processing} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-sun px-4 text-sm font-bold text-[#1c2520] shadow-pop disabled:opacity-60">
                            {processing ? t.saving : t.submit}
                            <ArrowRight aria-hidden="true" className="size-5" />
                        </button>
                    </div>
                </form>
            </main>

            <Link href="/logout" method="post" as="button" className="mx-auto mt-5 text-xs font-bold underline">
                Log out
            </Link>
        </MobileShell>
    );
}
