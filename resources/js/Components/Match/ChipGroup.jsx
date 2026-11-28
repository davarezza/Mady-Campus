import Chip from '../UI/Chip';
import FieldError from '../UI/FieldError';
import FieldLabel from '../UI/FieldLabel';

export default function ChipGroup({ label, hint, options, selected, onToggle, tone, error }) {
    return (
        <fieldset>
            <FieldLabel as="legend" className="mb-2">{label}</FieldLabel>
            {hint && <p className="mb-2 text-xs text-muted">{hint}</p>}
            <div className="flex flex-wrap gap-2">
                {options.map((option) => (
                    <Chip key={option.id} tone={tone} selected={selected.includes(option.id)} onClick={() => onToggle(option.id)}>
                        {option.name}
                    </Chip>
                ))}
            </div>
            <FieldError message={error} />
        </fieldset>
    );
}
