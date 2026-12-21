"use client";

import { motion } from "motion/react";

import type {
    WheelParticipant,
} from "@/features/spins/types/spin.types";

export type { WheelParticipant } from
        "@/features/spins/types/spin.types";

interface LotteryWheelProps {
    participants: WheelParticipant[];
    rotation: number;
    isSpinning: boolean;
    onAnimationComplete: () => void;
}

const CENTER = 300;
const RADIUS = 250;

const COLORS = [
    "var(--color-wheel-1)",
    "var(--color-wheel-2)",
    "var(--color-wheel-3)",
    "var(--color-wheel-4)",
    "var(--color-wheel-5)",
    "var(--color-wheel-6)",
    "var(--color-wheel-7)",
    "var(--color-wheel-8)",
];

function coordinates(angle: number) {
    const radians = (angle * Math.PI) / 180;

    return {
        x: CENTER + RADIUS * Math.cos(radians),
        y: CENTER + RADIUS * Math.sin(radians),
    };
}

function segmentPath(
    index: number,
    total: number
): string {
    const angle = 360 / total;

    const start = coordinates(
        -90 + index * angle
    );

    const end = coordinates(
        -90 + (index + 1) * angle
    );

    return [
        `M ${CENTER} ${CENTER}`,
        `L ${start.x} ${start.y}`,
        `A ${RADIUS} ${RADIUS} 0 ${angle > 180 ? 1 : 0} 1 ${end.x} ${end.y}`,
        "Z",
    ].join(" ");
}

function truncateName(
    value: string,
    maximum: number
): string {
    const characters = Array.from(value);

    return characters.length > maximum
        ? `${characters.slice(0, maximum - 1).join("")}…`
        : value;
}

export function LotteryWheel({
                                 participants,
                                 rotation,
                                 isSpinning,
                                 onAnimationComplete,
                             }: LotteryWheelProps) {
    const total = participants.length;

    const angle = total > 0 ? 360 / total : 0;

    const fontSize = total > 20
        ? 9
        : total > 12
            ? 11
            : 15;

    const maxNameLength = total > 20
        ? 5
        : total > 12
            ? 7
            : total > 7
                ? 10
                : 16;

    return (
        <div className="relative mx-auto aspect-square w-full max-w-[500px]">
            <div className="absolute inset-5 rounded-full border border-border-strong bg-surface-elevated shadow-2xl" />

            <motion.div
                className="relative aspect-square"
                initial={false}
                animate={{
                    rotate: rotation,
                }}
                transition={{
                    duration: isSpinning ? 5.5 : 0,
                    ease: [0.12, 0.82, 0.12, 1],
                }}
                onAnimationComplete={onAnimationComplete}
            >
                <svg
                    viewBox="0 0 600 600"
                    className="size-full"
                    role="img"
                    aria-label={`Lottery wheel with ${total} participants`}
                >
                    <circle
                        cx={CENTER}
                        cy={CENTER}
                        r={RADIUS + 8}
                        fill="var(--color-border)"
                    />

                    {total <= 1 ? (
                        <circle
                            cx={CENTER}
                            cy={CENTER}
                            r={RADIUS}
                            fill={total === 1 ? COLORS[0] : "var(--color-surface-elevated)"}
                        />
                    ) : (
                        participants.map((participant, index) => (
                            <path
                                key={participant.id}
                                d={segmentPath(index, total)}
                                fill={COLORS[index % COLORS.length]}
                                stroke="var(--color-background)"
                                strokeWidth="3"
                            />
                        ))
                    )}

                    {participants.map((participant, index) => {
                        const labelAngle = total === 1
                            ? 0
                            : (index + 0.5) * angle;

                        return (
                            <g
                                key={participant.id}
                                transform={`rotate(${labelAngle} ${CENTER} ${CENTER})`}
                            >
                                <title>{participant.name}</title>

                                <text
                                    x={CENTER}
                                    y={CENTER - 165}
                                    fill="var(--color-foreground)"
                                    fontSize={fontSize}
                                    fontWeight="600"
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                >
                                    {truncateName(
                                        participant.name,
                                        maxNameLength
                                    )}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </motion.div>

            {/* Fixed pointer and center hub */}

            <svg
                aria-hidden="true"
                viewBox="0 0 600 600"
                className="pointer-events-none absolute inset-0 size-full"
            >
                <path
                    d="M 300 79 L 281 29 L 319 29 Z"
                    fill="var(--color-primary)"
                    stroke="var(--color-background)"
                    strokeWidth="3"
                />

                <circle
                    cx={CENTER}
                    cy={CENTER}
                    r="56"
                    fill="var(--color-background)"
                    stroke="var(--color-border-strong)"
                    strokeWidth="4"
                />

                <text
                    x={CENTER}
                    y={CENTER - 4}
                    textAnchor="middle"
                    fill="var(--color-primary)"
                    fontSize="16"
                    fontWeight="800"
                    letterSpacing="2"
                >
                    WEEKLY
                </text>

                <text
                    x={CENTER}
                    y={CENTER + 17}
                    textAnchor="middle"
                    fill="var(--color-foreground)"
                    fontSize="14"
                    fontWeight="700"
                    letterSpacing="3"
                >
                    SPIN
                </text>
            </svg>
        </div>
    );
}