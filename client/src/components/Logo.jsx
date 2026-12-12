function Logo({ variant = "default", size = 48 }) {
    const isLight = variant === "light";

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 48 48"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Sweety logo"
        >
            <circle
                cx="24"
                cy="24"
                r="23"
                fill={isLight ? "#ffffff20" : "#ccfbf1"}
            />

            <path
                d="M8 24 H16 L21 12 L28 36 L33 24 H40"
                fill="none"
                stroke={isLight ? "#ffffff" : "#0f766e"}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default Logo;