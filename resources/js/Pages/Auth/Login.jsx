import { Head, useForm } from '@inertiajs/react';
import AuthFooter from '../../Components/Auth/AuthFooter';
import Divider from '../../Components/Auth/Divider';
import GoogleButton from '../../Components/Auth/GoogleButton';
import SubmitButton from '../../Components/Auth/SubmitButton';
import TextField from '../../Components/UI/TextField';
import { useAuthText } from '../../hooks/useAuthText';
import AuthLayout from '../../Layouts/AuthLayout';

export default function Login() {
    const { t } = useAuthText();
    const { data, setData, post, processing, errors, reset } = useForm({ email: '', password: '' });
    const isIncomplete = !data.email.trim() || !data.password;

    const submit = (event) => {
        event.preventDefault();
        post('/login', { onFinish: () => reset('password') });
    };

    return (
        <AuthLayout>
            <Head title={t.login} />

            <GoogleButton label={t.google} notice={t.googleSoon} />
            <Divider label={t.or} />

            <form onSubmit={submit} className="space-y-4">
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
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={data.password}
                    onChange={(value) => setData('password', value)}
                    error={errors.password}
                />
                <SubmitButton disabled={processing || isIncomplete}>{t.login}</SubmitButton>
            </form>

            <AuthFooter switchHref="/register" switchLabel={t.toRegister} forgotLabel={t.forgot} campusLabel={t.campusEmail} />
        </AuthLayout>
    );
}
