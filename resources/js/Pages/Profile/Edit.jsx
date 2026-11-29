import { Head, router, useForm } from '@inertiajs/react';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import MajorSearch from '../../Components/Onboarding/MajorSearch';
import TagPicker from '../../Components/Onboarding/TagPicker';
import AvatarGrid from '../../Components/Profile/AvatarGrid';
import CourseEditor from '../../Components/Profile/CourseEditor';
import UsernameInput from '../../Components/Profile/UsernameInput';
import Chip from '../../Components/UI/Chip';
import FieldError from '../../Components/UI/FieldError';
import FieldLabel from '../../Components/UI/FieldLabel';
import TextField from '../../Components/UI/TextField';
import { usePreference } from '../../hooks/usePreference';
import { useText } from '../../hooks/useText';
import { profileEditText } from '../../lang/profileEdit';
import MobileShell from '../../Layouts/MobileShell';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const selectClass = 'h-12 w-full rounded-xl border-2 border-ink bg-white px-3 text-[#1c2520]';

/** Tampil sebagai layar penuh tanpa navbar (seperti sheet), supaya tidak pindah tab tanpa sengaja. */
export default function Edit({ profile, usernameLockedUntil, avatars, majors, courses, skills, learningStyles, mbtiTypes }) {
    const { t, locale } = useText(profileEditText);
    const [theme] = usePreference('mady.theme', 'light');

    // semua nilai awal diambil dari profil sekarang, termasuk avatar yang sedang dipakai
    const form = useForm({
        ...profile,
        mbti: profile.mbti ?? '',
        custom_skills: [],
        custom_courses: [],
    });
    const { data, setData, errors, hasErrors, processing, isDirty } = form;

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    const errorFor = (...fields) => Object.entries(errors).find(([key]) => fields.includes(key.split('.')[0]))?.[1];
    // bentuk fungsi agar tidak menimpa perubahan lain
    const patch = (values) => setData((previous) => ({ ...previous, ...values }));

    const toggleStyle = (id) => {
        const ids = data.learning_style_ids;
        patch({ learning_style_ids: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id] });
    };

    const close = () => {
        if (!isDirty || window.confirm(t.discard)) router.visit('/profile');
    };

    const submit = (event) => {
        event.preventDefault();
        form.put('/profile', {
            preserveScroll: true,
            onError: () => requestAnimationFrame(() => document.querySelector('[data-error]')?.scrollIntoView({ block: 'center', behavior: 'smooth' })),
        });
    };

    return (
        <MobileShell className="bg-canvas text-content">
            <Head title={t.title} />

            <div className="flex items-start justify-between gap-3 px-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
                <h1 className="font-display text-4xl uppercase">{t.heading[0]}<br />{t.heading[1]}</h1>
                <button type="button" onClick={close} aria-label={t.close} className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-white text-[#1c2520]">
                    <X aria-hidden="true" className="size-5" />
                </button>
            </div>

            <form onSubmit={submit} noValidate className="flex flex-1 flex-col">
                <div className="flex-1 space-y-6 px-4 py-5">
                    <AvatarGrid title={t.pickAvatar} avatars={avatars} value={data.avatar_id} onChange={(id) => patch({ avatar_id: id })} error={errors.avatar_id} />

                    <TextField label={t.displayName} autoComplete="name" maxLength={100} value={data.name} onChange={(value) => patch({ name: value })} error={errors.name} />
                    <UsernameInput t={t} locale={locale} value={data.username} original={profile.username} lockedUntil={usernameLockedUntil} onChange={(value) => patch({ username: value })} error={errors.username} />
                    <MajorSearch label={t.major} placeholder={t.majorPlaceholder} emptyText={t.noResult} majors={majors} value={data.major_id} onChange={(id) => patch({ major_id: id })} error={errors.major_id} />

                    <div>
                        <FieldLabel as="label" htmlFor="semester" className="mb-2">{t.semester}</FieldLabel>
                        <select id="semester" value={data.semester ?? ''} onChange={(event) => patch({ semester: Number(event.target.value) })} className={selectClass}>
                            {SEMESTERS.map((semester) => <option key={semester} value={semester}>{semester === 8 ? '8+' : semester}</option>)}
                        </select>
                        <FieldError message={errors.semester} />
                    </div>

                    <fieldset>
                        <FieldLabel as="legend" className="mb-2">{t.learningStyle}</FieldLabel>
                        <div className="flex flex-wrap gap-2">
                            {learningStyles.map((style) => <Chip key={style.id} selected={data.learning_style_ids.includes(style.id)} onClick={() => toggleStyle(style.id)}>{style.name}</Chip>)}
                        </div>
                        <FieldError message={errorFor('learning_style_ids')} />
                    </fieldset>

                    <div>
                        <FieldLabel as="label" htmlFor="mbti" className="mb-2">{t.mbti}</FieldLabel>
                        <select id="mbti" value={data.mbti} onChange={(event) => patch({ mbti: event.target.value })} className={selectClass}>
                            <option value="">{t.mbtiNone}</option>
                            {mbtiTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                        </select>
                        <FieldError message={errors.mbti} />
                    </div>

                    <TagPicker
                        label={t.skills}
                        placeholder={t.addSkill}
                        addLabel={t.add}
                        options={skills}
                        selectedIds={data.skill_ids}
                        customNames={data.custom_skills}
                        onChange={(ids, names) => patch({ skill_ids: ids, custom_skills: names })}
                        error={errorFor('skill_ids', 'custom_skills')}
                    />

                    <CourseEditor
                        t={t}
                        options={courses}
                        selectedIds={data.course_ids}
                        customNames={data.custom_courses}
                        onChange={(ids, names) => patch({ course_ids: ids, custom_courses: names })}
                        error={errorFor('course_ids', 'custom_courses')}
                    />
                </div>

                {/* tombol simpan selalu terlihat walaupun form panjang */}
                <div className="sticky bottom-0 z-30 border-t-2 border-ink bg-canvas px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                    {hasErrors && <p role="alert" className="mb-2 text-center text-xs font-bold text-red-700 dark:text-red-300">{t.fixErrors}</p>}
                    <button type="submit" disabled={processing || !isDirty} className="h-12 w-full rounded-full border-2 border-ink bg-sun text-sm font-bold text-[#1c2520] shadow-pop disabled:opacity-50">
                        {processing ? t.saving : t.save}
                    </button>
                </div>
            </form>
        </MobileShell>
    );
}
