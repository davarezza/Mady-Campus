export default function FieldError({ message }) {
    if (!message) {
        return null;
    }

    return (
        <p data-error role="alert" className="mt-2 text-[13px] font-semibold text-red-700 dark:text-red-300">
            {message}
        </p>
    );
}
