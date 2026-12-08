const Logo = ({ className }: { className?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width="24"
      height="24"
      className={className}
    >
      <g id="dentalens-d-mark" transform="translate(8, 4)">
        <path
          d="M 18 28 
             C 6 28, 1 36, 3 50 
             C 5 64, 12 88, 18 88 
             C 22 88, 24 72, 30 72 
             C 36 72, 38 86, 42 86 
             C 48 86, 56 64, 58 50 
             C 60 36, 54 28, 42 28 
             C 36 28, 33 32, 30 32 
             C 27 32, 24 28, 18 28 Z"
          fill="#538D97"
        />

        <path
          d="M 4 12 
             L 38 12 
             C 66 12, 84 30, 84 52 
             C 84 74, 66 92, 38 92 
             L 28 92 
             L 31 80 
             L 38 80 
             C 58 80, 71 68, 71 52 
             C 71 36, 58 24, 38 24 
             L 4 24 Z"
          fill="#172B3A"
        />
      </g>
    </svg>
  );
};

export default Logo;
