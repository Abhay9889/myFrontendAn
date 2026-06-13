const WaveDivider = ({ flip = false, color = '#0a0a0f' }) => {
  return (
    <div
      className="w-full pointer-events-none select-none leading-[0] overflow-hidden"
      style={{
        transform: flip ? 'scaleY(-1)' : undefined,
      }}
    >
      <svg
        className="relative block w-[200%] h-[40px] md:h-[60px] lg:h-[80px]"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 2880 80"
        preserveAspectRatio="none"
        style={{
          animation: 'waveShift 8s ease-in-out infinite alternate',
        }}
      >
        {/* Background wave — lower opacity for depth */}
        <path
          d="M0,40 C360,80 720,0 1080,40 C1440,80 1800,0 2160,40 C2520,80 2880,0 2880,40 L2880,80 L0,80 Z"
          fill={color}
          fillOpacity="0.5"
        />
        {/* Foreground wave — full opacity */}
        <path
          d="M0,50 C320,10 640,70 960,40 C1280,10 1600,70 1920,40 C2240,10 2560,70 2880,40 L2880,80 L0,80 Z"
          fill={color}
          fillOpacity="1"
        />
      </svg>
    </div>
  );
};

export default WaveDivider;
