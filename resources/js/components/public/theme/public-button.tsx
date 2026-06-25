import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type PublicButtonVariant =
    | 'primary'
    | 'secondary'
    | 'outline'
    | 'ghost'
    | 'inverse'
    | 'link';

type PublicButtonProps = {
    href: ComponentProps<typeof Link>['href'];
    children: ReactNode;
    variant?: PublicButtonVariant;
    size?: 'default' | 'lg';
    shape?: 'default' | 'pill';
    withArrow?: boolean;
    className?: string;
};

const variantClasses: Record<PublicButtonVariant, string> = {
    primary:
        'bg-public-primary text-public-primary-foreground hover:!bg-public-primary/90 hover:!text-public-primary-foreground focus-visible:ring-public-ring',
    secondary:
        'bg-public-secondary text-public-secondary-foreground hover:!bg-public-secondary/90 hover:!text-public-secondary-foreground focus-visible:ring-public-ring',
    outline:
        'border border-current bg-transparent text-current hover:!border-current hover:!bg-current/8 hover:!text-current focus-visible:ring-public-ring',
    ghost: 'bg-transparent text-current hover:!bg-current/8 hover:!text-current focus-visible:ring-public-ring',
    inverse:
        'bg-public-surface-dark-foreground text-public-surface-dark hover:!bg-public-surface-dark-foreground/90 hover:!text-public-surface-dark focus-visible:ring-public-ring',
    link: 'h-auto bg-transparent px-0 text-current underline-offset-4 hover:!bg-transparent hover:!text-current hover:underline focus-visible:ring-public-ring',
};

export function PublicButton({
    href,
    children,
    variant = 'primary',
    size = 'lg',
    shape = 'pill',
    withArrow = true,
    className,
}: PublicButtonProps) {
    return (
        <Button
            asChild
            size={size}
            variant="ghost"
            className={cn(
                'group h-12 px-7 text-[0.9rem] font-semibold tracking-wide shadow-none transition-[transform,background-color,box-shadow,border-color,color] duration-300 ease-luxury hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                shape === 'pill' ? 'rounded-full' : 'rounded-lg',
                variantClasses[variant],
                className,
            )}
        >
            <Link href={href}>
                {children}
                {withArrow && (
                    <ArrowRight
                        className="ms-2 size-4 transition-transform duration-300 ease-luxury group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                        aria-hidden
                    />
                )}
            </Link>
        </Button>
    );
}
