import Chip from '../UI/Chip';
import FieldError from '../UI/FieldError';
import FieldLabel from '../UI/FieldLabel';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function SemesterPicker({ label, value, onChange, error }) {
    return (
        <fieldset>
            <FieldLabel as="legend" className="mb-3">{label}</FieldLabel>
            <div className="grid grid-cols-4 gap-2">
                {SEMESTERS.map((semester) => (
                    <Chip key={semester} tone="sun" selected={value === semester} onClick={() => onChange(semester)} className="px-1 whitespace-nowrap">
                        SEM {semester === 8 ? '8+' : semester}
                    </Chip>
                ))}
            </div>
            <FieldError message={error} />
        </fieldset>
    );
}
