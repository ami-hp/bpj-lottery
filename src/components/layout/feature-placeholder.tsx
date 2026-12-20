
import type { LucideIcon } from "lucide-react";

interface FeaturePlaceholderProps {
    title: string;
    description: string;
    nextStep: string;
    icon: LucideIcon;
}

export function FeaturePlaceholder({
                                       title,
                                       description,
                                       nextStep,
                                       icon: Icon,
                                   }: FeaturePlaceholderProps) {
    return (
        <section className="flex min-h-[65vh] items-center justify-center">

            <div className="max-w-md text-center">

                <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                    <Icon size={28} strokeWidth={1.7} />
                </div>

                <p className="text-[10px] font-semibold tracking-[0.2em] text-primary">
                    COMING IN {nextStep.toUpperCase()}
                </p>

                <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
                    {title}
                </h2>

                <p className="mt-3 text-sm leading-7 text-muted">
                    {description}
                </p>

                <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs text-subtle">
                    <span className="size-1.5 rounded-full bg-primary" />
                    Foundation is ready
                </div>

            </div>

        </section>
    );
}
