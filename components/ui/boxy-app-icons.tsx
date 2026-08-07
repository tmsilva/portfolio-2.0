import React from 'react';

const AppIcons = () => {
  return (
    <div className="flex justify-center items-center w-full max-w-lg mx-auto py-4">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 340 90"
        className="w-full h-auto overflow-visible"
      >
        {/* 1. WhatsApp Tile */}
        <a href="https://wa.me/5534998919610" target="_blank" rel="noopener noreferrer">
          <g className="boxy-tile tile-whatsapp transition-all duration-300 ease-out cursor-pointer hover:-translate-y-2.5">
            <polygon points="17,32 45,46 45,72 17,58" fill="#1A1E26" className="side-left transition-colors duration-300" />
            <polygon points="45,46 73,32 73,58 45,72" fill="#14171E" className="side-right transition-colors duration-300" />
            <polygon points="45,18 73,32 45,46 17,32" fill="#222730" stroke="rgba(37, 211, 102, 0.4)" strokeWidth="1" className="top-face transition-colors duration-300" />
            
            <g transform="translate(45, 32) matrix(0.866025 -0.5 0.866025 0.5 0 0) scale(0.65) translate(-12, -12)">
              <path
                fill="#25D366"
                className="icon-path transition-colors duration-300"
                d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884"
              />
            </g>
          </g>
        </a>

        {/* 2. LinkedIn Tile */}
        <a href="https://www.linkedin.com/in/thiagomsy/" target="_blank" rel="noopener noreferrer">
          <g className="boxy-tile tile-linkedin transition-all duration-300 ease-out cursor-pointer hover:-translate-y-2.5">
            <polygon points="97,32 125,46 125,72 97,58" fill="#1A1E26" className="side-left transition-colors duration-300" />
            <polygon points="125,46 153,32 153,58 125,72" fill="#14171E" className="side-right transition-colors duration-300" />
            <polygon points="125,18 153,32 125,46 97,32" fill="#222730" stroke="rgba(10, 102, 194, 0.4)" strokeWidth="1" className="top-face transition-colors duration-300" />
            
            <g transform="translate(125, 32) matrix(0.866025 -0.5 0.866025 0.5 0 0) scale(0.65) translate(-12, -12)">
              <path
                fill="#0A66C2"
                className="icon-path transition-colors duration-300"
                d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"
              />
            </g>
          </g>
        </a>

        {/* 3. GitHub Tile */}
        <a href="https://github.com/tmsilva" target="_blank" rel="noopener noreferrer">
          <g className="boxy-tile tile-github transition-all duration-300 ease-out cursor-pointer hover:-translate-y-2.5">
            <polygon points="177,32 205,46 205,72 177,58" fill="#1A1E26" className="side-left transition-colors duration-300" />
            <polygon points="205,46 233,32 233,58 205,72" fill="#14171E" className="side-right transition-colors duration-300" />
            <polygon points="205,18 233,32 205,46 177,32" fill="#222730" stroke="rgba(128, 90, 213, 0.4)" strokeWidth="1" className="top-face transition-colors duration-300" />
            
            <g transform="translate(205, 32) matrix(0.866025 -0.5 0.866025 0.5 0 0) scale(0.65) translate(-12, -12)">
              <path
                fill="#A855F7"
                className="icon-path transition-colors duration-300"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </g>
          </g>
        </a>

        {/* 4. Instagram Tile */}
        <a href="https://www.instagram.com/t_melos/" target="_blank" rel="noopener noreferrer">
          <g className="boxy-tile tile-instagram transition-all duration-300 ease-out cursor-pointer hover:-translate-y-2.5">
            <polygon points="257,32 285,46 285,72 257,58" fill="#1A1E26" className="side-left transition-colors duration-300" />
            <polygon points="285,46 313,32 313,58 285,72" fill="#14171E" className="side-right transition-colors duration-300" />
            <polygon points="285,18 313,32 285,46 257,32" fill="#222730" stroke="rgba(230, 104, 60, 0.4)" strokeWidth="1" className="top-face transition-colors duration-300" />
            
            <g transform="translate(285, 32) matrix(0.866025 -0.5 0.866025 0.5 0 0) scale(0.65) translate(-12, -12)">
              <path
                fill="#E6683C"
                className="icon-path transition-colors duration-300"
                d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"
              />
            </g>
          </g>
        </a>
      </svg>
    </div>
  );
};

export default AppIcons;
