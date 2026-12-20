
import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
    label: string;
    value: number;
    description: string;
    icon: LucideIcon;
}

export function MetricCard({
                               label,
                               value,
                               description,
                               icon: Icon,
                           }: MetricCardProps) {
    return (
        <article className="surface-card p-5 transition-colors duration-200 hover:border-border-strong sm:p-6">

            <div className="flex items-start justify-between">

                <div className="min-w-0">

                    <p className="text-sm font-medium text-muted">
                        {label}
                    </p>

                    <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                        {value.toLocaleString("en-US")}
                    </p>

                    <p className="mt-2 text-xs leading-5 text-subtle">
                        {description}
                    </p>

                </div>

                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary">
          <Icon size={20} strokeWidth={1.8} />
        </span>

            </div>

        </article>
    );
}
