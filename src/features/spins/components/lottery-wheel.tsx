
"use client";

import { motion } from "motion/react";

export interface WheelParticipant {
    id: string;
    name: string;
}

interface LotteryWheelProps {
    participants: WheelParticipant[];
    rotation: number;
    isSpinning: boolean;
    onAnimationComplete: () => void;
}

const CENTER = 300;
const RADIUS = 250;

const SEGMENT_COLORS = [
    "#15543A",
    "#21704D",
    "#2B855C",
    "#174B35",
    "#368D63",
    "#1A6244",
    "#246D4A",
    "#3A9569",
];

function polarToCartesian(
    angle: number,
    radius: number
): { x: number; y: number } {
    const radians = (angle * Math.PI) / 180;

    return {
        x: CENTER + radius * Math.cos(radians),
        y: CENTER + radius * Math.sin(radians),
    };
}

function getSegmentPath(
    index: number,
    total: number
): string {
    const segmentAngle = 360 / total;

    const startAngle = -90 + index * segmentAngle;
    const endAngle = startAngle + segmentAngle;

    const start = polarToCartesian(startAngle, RADIUS);
    const end = polarToCartesian(endAngle, RADIUS);

    const largeArcFlag = segmentAngle > 180 ? 1 : 0;

    return [
        `M ${CENTER} ${CENTER}`,
        `L ${start.x} ${start.y}`,
        `A ${RADIUS} ${RADIUS} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
        "Z",
    ].join(" ");
}

function truncateName(
    name: string,
    maximumLength: number
): string {
    if (name.length <= maximumLength) {
        return name;
    }

    return `${name.slice(0, maximumLength - 1)}…`;
}

export function LotteryWheel({
                                 participants,
                                 rotation,
                                 isSpinning,
                                 onAnimationComplete,
                             }: LotteryWheelProps) {
    const total = participants.length;

    const segmentAngle = total > 0 ? 360 / total : 0;

    const fontSize =
        total > 20 ? 8 :
            total > 12 ? 10 :
                total > 7 ? 12 : 14;

    const maximumNameLength =
        total > 20 ? 5 :
            total > 12 ? 7 :
                total > 7 ? 10 : 14;

    return (
        <div className="relative mx-auto w-full max-w-[490px]">

            {/* Fixed pointer */}

            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[-7px] z-20 -translate-x-1/2"
            >
                <div className="h-0 w-0 border-x-[15px] border-t-[29px] border-x-transparent border-t-primary drop-shadow-[0_3px_8px_rgba(0,0,0,0.6)]" />
            </div>

            {/* Wheel outer frame */}

            <div className="relative rounded-full border-[7px] border-[#263C2E] bg-[#101B14] p-2 shadow-[0_20px_70px_rgba(0,0,0,0.4)]">

                <motion.div
                    className="relative aspect-square w-full overflow-hidden rounded-full"
                    style={{
                        transformOrigin: "50% 50%",
                        willChange: isSpinning ? "transform" : "auto",
                    }}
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
                        aria-label={
                            total > 0
                                ? `Lottery wheel with ${total} participants`
                                : "Empty lottery wheel"
                        }
                    >

                        <title>Weekly Spin lottery wheel</title>

                        <desc>
                            All active participants have an equally sized
                            segment on the wheel.
                        </desc>

                        {total === 0 ? (

                            <circle
                                cx={CENTER}
                                cy={CENTER}
                                r={RADIUS}
                                fill="#17251C"
                                stroke="#35493A"
                                strokeWidth="3"
                            />

                        ) : total === 1 ? (

                            <circle
                                cx={CENTER}
                                cy={CENTER}
                                r={RADIUS}
                                fill={SEGMENT_COLORS[0]}
                                stroke="#0B120E"
                                strokeWidth="3"
                            />

                        ) : (

                            participants.map((participant, index) => {
                                const midAngle =
                                    -90 + (index + 0.5) * segmentAngle;

                                const rotationAngle = midAngle + 90;

                                return (
                                    <g key={participant.id}>

                                        <path
                                            d={getSegmentPath(index, total)}
                                            fill={
                                                SEGMENT_COLORS[
                                                index % SEGMENT_COLORS.length
                                                    ]
                                            }
                                            stroke="#0B120E"
                                            strokeWidth="3"
                                        />

                                        <text
                                            x={CENTER}
                                            y={CENTER - 157}
                                            transform={`rotate(${rotationAngle} ${CENTER} ${CENTER})`}
                                            textAnchor="middle"
                                            dominantBaseline="middle"
                                            fill="#F2FFF6"
                                            fontSize={fontSize}
                                            fontWeight="600"
                                            letterSpacing="0.1"
                                        >
                                            {truncateName(
                                                participant.name,
                                                maximumNameLength
                                            )}
                                        </text>

                                    </g>
                                );
                            })

                        )}

                        {/* Single participant label */}

                        {total === 1 && (
                            <text
                                x={CENTER}
                                y={CENTER - 157}
                                textAnchor="middle"
                                fill="#F2FFF6"
                                fontSize="18"
                                fontWeight="600"
                            >
                                {truncateName(participants[0].name, 20)}
                            </text>
                        )}

                        {/* Wheel center */}

                        <circle
                            cx={CENTER}
                            cy={CENTER}
                            r="55"
                            fill="#0B120E"
                            stroke="#45664F"
                            strokeWidth="4"
                        />

                        <circle
                            cx={CENTER}
                            cy={CENTER}
                            r="43"
                            fill="#14251A"
                            stroke="#263C2E"
                            strokeWidth="1.5"
                        />

                        <text
                            x={CENTER}
                            y={CENTER - 5}
                            textAnchor="middle"
                            fill="#6EE7A1"
                            fontSize="17"
                            fontWeight="800"
                            letterSpacing="2"
                        >
                            WEEKLY
                        </text>

                        <text
                            x={CENTER}
                            y={CENTER + 17}
                            textAnchor="middle"
                            fill="#EDF5EF"
                            fontSize="15"
                            fontWeight="700"
                            letterSpacing="3"
                        >
                            SPIN
                        </text>

                    </svg>

                </motion.div>

                {/* External decorative ring */}

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[-2px] rounded-full border border-white/5"
                />

            </div>

        </div>
    );
}
