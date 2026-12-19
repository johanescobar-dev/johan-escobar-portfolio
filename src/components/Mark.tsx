export default function Mark() {
  return (
    <svg
      className="mark"
      aria-hidden="true"
      viewBox="0 0 392 392"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
    >
      {Array.from({ length: 18 }, (_, i) => (
        <path
          key={i}
          transform={"translate(" + i * 5 + " " + i * 4 + ")"}
          d="M95 12H290V171A138 138 0 0 1 14 171H111A41 41 0 0 0 193 171V105H95Z"
        />
      ))}
    </svg>
  );
}
