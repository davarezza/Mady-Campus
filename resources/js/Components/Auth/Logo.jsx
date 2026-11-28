import { useState } from 'react';

// Ekspor logo dari Figma ke public/images/logo.png
export default function Logo({ className = '' }) {
    const [isMissing, setIsMissing] = useState(false);

    if (isMissing) {
        return <span className={`font-display text-lg ${className}`}>MaDy</span>;
    }

    return <img src="/images/logo.png" alt="MaDy" onError={() => setIsMissing(true)} className={`h-9 w-auto ${className}`} />;
}
