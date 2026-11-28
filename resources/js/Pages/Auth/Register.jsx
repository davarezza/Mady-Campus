import { Head, useForm } from '@inertiajs/react';
import AuthFooter from '../../Components/Auth/AuthFooter';
import Divider from '../../Components/Auth/Divider';
import GoogleButton from '../../Components/Auth/GoogleButton';
import SubmitButton from '../../Components/Auth/SubmitButton';
import TextField from '../../Components/UI/TextField';
import { useAuthText } from '../../hooks/useAuthText';
import AuthLayout from '../../Layouts/AuthLayout';

export default function Register() {
    const { t } = useAuthText();
    const { data, setData, post, processing, errors, reset } = useForm({ name: '', email: '', password: '' });
    const isIncomplete = !data.name.trim() || !data.email.trim() || !data.password;

    const submit = (event) => {
        event.preventDefault();
        post('/register', { onFinish: () => reset('password') });
    };

    return (
        <AuthLayout>
            <Head title={t.register} />

            <GoogleButton label={t.google} notice={t.googleSoon} />
            <Divider label={t.or} />

            <form onSubmit={submit} className="space-y-4">
                <TextField
                    label={t.name}
                    name="name"
                    autoComplete="name"
                    placeholder={t.namePlaceholder}
                    value={data.name}
                    onChange={(value) => setData('name', value)}
                    error={errors.name}
                />
                <TextField
                    label={t.email}
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="agia@campus.ac.id"
                    value={data.email}
                    onChange={(value) => setData('email', value)}
                    hint={t.emailHint}
                    error={errors.email}
                />
                <TextField
                    label={t.password}
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={data.password}
                    onChange={(value) => setData('password', value)}
                    error={errors.password}
                />
                <SubmitButton disabled={processing || isIncomplete}>{t.register}</SubmitButton>
            </form>

            <AuthFooter switchHref="/login" switchLabel={t.toLogin} forgotLabel={t.forgot} campusLabel={t.campusEmail} />
        </AuthLayout>
    );
}
