import { EditorialSectionIntro } from '@/components/public/editorial-section-intro';

type SectionIntroProps = {
    eyebrow?: string;
    heading: string;
    description?: string;
    align?: 'start' | 'center';
    /** `dark` = dark text on light bg. `light` = light text on dark bg. */
    tone?: 'light' | 'dark';
    size?: 'md' | 'lg';
    className?: string;
};

/**
 * Backwards-compatible alias for {@link EditorialSectionIntro}.
 * Prefer importing `EditorialSectionIntro` directly in new code.
 */
export function SectionIntro(props: SectionIntroProps) {
    return <EditorialSectionIntro {...props} />;
}
