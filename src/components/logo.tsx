export const AlumotionLogo = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 170 34"
      role="img"
      aria-label="Alumotion Logo"
      {...props}
    >
      <style>{`.logo-red{fill:hsl(var(--primary));}.logo-text{fill:hsl(var(--foreground));font-family:Poppins, sans-serif;font-weight:700;font-size:20px;}`}</style>
      <text className="logo-text" transform="translate(34 24.5)">
        <tspan x="0" y="0">alumotion</tspan>
      </text>
      <path
        className="logo-red"
        d="M24.2,27.5,12.6,15.9,1,27.5V6.1L12.6,17.7,24.2,6.1V27.5Z"
      />
    </svg>
  );
