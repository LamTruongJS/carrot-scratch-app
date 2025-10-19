const TrashIcon = ({ size = 90, className = '', isTrashOpen = false }: { size?: number, className?: string, isTrashOpen?: boolean }) => (
    <div className={`${className}`} style={{ width: size, height: 160 }}>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 24 24"
        fill="none"
        className={`transition-colors duration-300 ${isTrashOpen ? 'text-gray-800' : 'text-gray-600'}`}
      >
        {/* Trash lid with rotation animation */}
        <g className={`origin-center transition-transform duration-300 ${isTrashOpen ? 'rotate-12 -translate-y-1' : 'rotate-0 translate-y-0'}`}>
          <path
            d="M3 6h18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          
          {/* Trash handle */}
          <path
            d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        
        {/* Trash container */}
        <path
          d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Vertical lines inside trash with stagger animation */}
        <line
          x1="10"
          y1="11"
          x2="10"
          y2="17"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        //   className={`transition-all duration-300 ${isTrashOpen ? 'stroke-red-400 opacity-80' : ''}`}
        />
        <line
          x1="14"
          y1="11"
          x2="14"
          y2="17"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        //   className={`transition-all duration-300 delay-75 ${isTrashOpen ? 'stroke-red-400 opacity-80' : ''}`}
        />
        
        {/* Trash particles animation */}
        <g className={`transition-opacity duration-300 delay-150 ${isTrashOpen ? 'opacity-100' : 'opacity-0'}`}>
          <circle cx="12" cy="8" r="1" fill="currentColor" className="animate-pulse" />
          <circle cx="15" cy="9" r="0.5" fill="currentColor" className="animate-pulse delay-100" />
          <circle cx="9" cy="9" r="0.5" fill="currentColor" className="animate-pulse delay-200" />
        </g>
      </svg>
    </div>
  )

export default TrashIcon