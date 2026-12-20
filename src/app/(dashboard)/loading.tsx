
export default function DashboardLoading() {
    return (
        <div
            role="status"
            aria-label="Loading page"
            className="animate-pulse space-y-8"
        >

            <div className="h-64 rounded-[28px] bg-surface" />

            <div className="space-y-3">
                <div className="h-5 w-36 rounded-lg bg-surface" />
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <div className="h-32 rounded-2xl bg-surface" />
                    <div className="h-32 rounded-2xl bg-surface" />
                    <div className="h-32 rounded-2xl bg-surface" />
                </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
                <div className="h-72 rounded-2xl bg-surface" />
                <div className="h-72 rounded-2xl bg-surface" />
            </div>

            <span className="sr-only">
        Loading Weekly Spin...
      </span>

        </div>
    );
}
