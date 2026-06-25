import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

type AdminSearchInputProps = {
    name?: string;
    defaultValue?: string | null;
    placeholder?: string;
};

export function AdminSearchInput({
    name = 'search',
    defaultValue,
    placeholder = 'Search...',
}: AdminSearchInputProps) {
    return (
        <div className="relative min-w-0 flex-1 sm:min-w-64">
            <Search
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
            />
            <Input
                name={name}
                defaultValue={defaultValue ?? ''}
                placeholder={placeholder}
                className="ps-9"
            />
        </div>
    );
}
