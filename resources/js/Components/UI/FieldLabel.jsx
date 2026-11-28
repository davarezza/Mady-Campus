export default function FieldLabel({ as: Tag = 'span', className = '', ...props }) {
    return <Tag className={`block text-[11px] font-bold tracking-widest uppercase ${className}`} {...props} />;
}
