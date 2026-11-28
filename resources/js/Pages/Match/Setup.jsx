import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import ChipGroup from '../../Components/Match/ChipGroup';
import SearchSelect from '../../Components/Match/SearchSelect';
import Chip from '../../Components/UI/Chip';
import FieldError from '../../Components/UI/FieldError';
import FieldLabel from '../../Components/UI/FieldLabel';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useText } from '../../hooks/useText';
import { matchText } from '../../lang/match';
import AppLayout from '../../Layouts/AppLayout';

const DURATIONS = [30, 60, 90, 120, 180];
const inputClass = 'h-12 w-full rounded-xl border-2 border-ink bg-white px-3.5 text-[#1c2520]';

const toggle = (list, item) => (list.includes(item) ? list.filter((value) => value !== item) : [...list, item]);
const pad = (number) => String(number).padStart(2, '0');
const localDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const daysFromNow = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return localDate(date);
};

export default function Setup({ mode, courses, skills, learningStyles, myLearningStyleIds, filtersByRole, radiusOptions }) {
    const { t } = useText(matchText);
    const [dateChoice, setDateChoice] = useState('today');
    const [date, setDate] = useState(daysFromNow(0));
    const [time, setTime] = useState(() => {
        const next = new Date(Date.now() + 60 * 60 * 1000);
        return `${pad(next.getHours())}:00`;
    });

    const form = useForm({
        mode,
        role: 'study_partner',
        campus_scope: 'campus',
        course_id: null,
        topic: '',
        duration_minutes: 60,
        radius_m: 500,
        squad_size: 4,
        use: filtersByRole.study_partner,
        learning_style_ids: myLearningStyleIds,
        skill_ids: [],
    });
    const { data, setData, errors, processing } = form;
    const patch = (values) => setData((previous) => ({ ...previous, ...values }));
    const errorFor = (field) => Object.entries(errors).find(([key]) => key.split('.')[0] === field)?.[1];

    const isCompetition = data.role === 'teammate';
    const uses = (filter) => data.use.includes(filter);
    const { position, status } = useGeolocation(uses('distance'));
    const waitingForLocation = uses('distance') && !position;

    // ganti peran = kriteria yang tersedia ikut berganti
    const changeRole = (role) => patch({ role, use: filtersByRole[role], course_id: null, topic: '' });

    const submit = (event) => {
        event.preventDefault();

        form.transform((values) => ({
            ...values,
            // dikirim sebagai UTC supaya zona waktu perangkat tidak hilang
            starts_at: new Date(`${date}T${time}`).toISOString(),
            latitude: position?.latitude ?? null,
            longitude: position?.longitude ?? null,
        }));
        form.post('/match');
    };

    const chooseDate = (choice) => {
        setDateChoice(choice);
        if (choice !== 'custom') setDate(daysFromNow(choice === 'today' ? 0 : 1));
    };

    return (
        <div>
            <Head title={t.setup} />

            <Link href="/" className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-bold text-[#1c2520]">
                <ArrowLeft aria-hidden="true" className="size-4" /> {t.back}
            </Link>

            <h1 className="mt-4 flex items-center gap-3 font-display text-4xl uppercase">
                {t.title}
                <span className="rounded-full border-2 border-ink px-3 py-0.5 font-sans text-xs font-bold">{mode}</span>
            </h1>

            <form onSubmit={submit} noValidate className="mt-4 space-y-5 rounded-3xl border-2 border-ink p-4">
                <div>
                    <FieldLabel as="label" htmlFor="role" className="mb-2">{t.role}</FieldLabel>
                    <select id="role" value={data.role} onChange={(event) => changeRole(event.target.value)} className={inputClass}>
                        {Object.keys(filtersByRole).map((role) => <option key={role} value={role}>{t.roles[role]}</option>)}
                    </select>
                    <FieldError message={errors.role} />
                </div>

                {isCompetition ? (
                    <SearchSelect key="field" label={t.field} placeholder={t.fieldPlaceholder} options={skills} onSelect={(_, text) => patch({ topic: text })} error={errors.topic} />
                ) : (
                    <SearchSelect key={`course-${data.role}`} label={t.course} placeholder={t.coursePlaceholder} options={courses} groupLabels={t.courseGroups} emptyText={t.noCourse} onSelect={(course) => patch({ course_id: course?.id ?? null, topic: course?.name ?? '' })} error={errors.course_id ?? errors.topic} />
                )}

                <fieldset>
                    <FieldLabel as="legend" className="mb-2">{t.when}</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                        {[['today', t.today], ['tomorrow', t.tomorrow], ['custom', t.pickDate]].map(([key, label]) => (
                            <Chip key={key} selected={dateChoice === key} onClick={() => chooseDate(key)}>{label}</Chip>
                        ))}
                    </div>
                    {dateChoice === 'custom' && <input type="date" aria-label={t.pickDate} value={date} min={daysFromNow(0)} onChange={(event) => event.target.value && setDate(event.target.value)} className={`mt-2 ${inputClass}`} />}
                </fieldset>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <FieldLabel as="label" htmlFor="time" className="mb-2">{t.startTime}</FieldLabel>
                        <input id="time" type="time" value={time} onChange={(event) => event.target.value && setTime(event.target.value)} className={inputClass} />
                    </div>
                    <div>
                        <FieldLabel as="label" htmlFor="duration" className="mb-2">{t.duration}</FieldLabel>
                        <select id="duration" value={data.duration_minutes} onChange={(event) => setData('duration_minutes', Number(event.target.value))} className={inputClass}>
                            {DURATIONS.map((minutes) => <option key={minutes} value={minutes}>{t.minutes(minutes)}</option>)}
                        </select>
                    </div>
                </div>
                <FieldError message={errors.starts_at} />

                {mode === 'squad' && (
                    <div>
                        <FieldLabel as="label" htmlFor="size" className="mb-2">{t.size}</FieldLabel>
                        <select id="size" value={data.squad_size} onChange={(event) => setData('squad_size', Number(event.target.value))} className={inputClass}>
                            {[3, 4, 5, 6, 7, 8, 9, 10].map((size) => <option key={size} value={size}>{size}</option>)}
                        </select>
                        <FieldError message={errors.squad_size} />
                    </div>
                )}

                <div>
                    <ChipGroup
                        label={t.reach}
                        options={['campus', 'all'].map((key) => ({ id: key, name: t.reachNames[key] }))}
                        selected={[data.campus_scope]}
                        onToggle={(value) => setData('campus_scope', value)}
                        error={errors.campus_scope}
                    />
                    <p className="mt-2 text-xs text-muted">{t.reachHint[data.campus_scope]}</p>
                </div>

                <ChipGroup label={t.filters} hint={t.filtersHint} options={filtersByRole[data.role].map((key) => ({ id: key, name: t.filterNames[key] }))} selected={data.use} onToggle={(key) => setData('use', toggle(data.use, key))} error={errorFor('use')} />

                {uses('learning_style') && <ChipGroup tone="sun" label={t.styles} options={learningStyles} selected={data.learning_style_ids} onToggle={(id) => setData('learning_style_ids', toggle(data.learning_style_ids, id))} error={errorFor('learning_style_ids')} />}
                {uses('skills') && <ChipGroup tone="sun" label={t.skills} options={skills} selected={data.skill_ids} onToggle={(id) => setData('skill_ids', toggle(data.skill_ids, id))} error={errorFor('skill_ids')} />}

                {/* radius juga berlaku sebagai batas bagi orang yang memfilter jarak */}
                {uses('distance') && (
                    <div>
                        <ChipGroup label={t.radius} options={radiusOptions.map((value) => ({ id: value, name: `${value} m` }))} selected={[data.radius_m]} onToggle={(value) => setData('radius_m', value)} />
                        <p className="mt-2 text-xs text-muted">{t.locationNote}</p>
                        {waitingForLocation && <p role="status" className="mt-2 text-xs font-bold">{status === 'loading' ? t.locationNeeded : `${t.locationNeeded} (${status})`}</p>}
                        <FieldError message={errors.latitude} />
                    </div>
                )}

                {form.hasErrors && <p role="alert" className="text-sm font-bold text-red-700 dark:text-red-300">{t.fixErrors}</p>}

                <button type="submit" disabled={processing || waitingForLocation} className="h-12 w-full rounded-full border-2 border-ink bg-sun font-bold text-[#1c2520] shadow-pop disabled:opacity-50">
                    {processing ? t.searching : t.submit}
                </button>
            </form>
        </div>
    );
}

Setup.layout = (page) => <AppLayout>{page}</AppLayout>;
