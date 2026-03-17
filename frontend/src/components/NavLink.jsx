const NavLink = ({ children, onClick, active }) => {
    return (
      <button
        onClick={onClick}
        className={`font-medium transition-colors ${
          active ? 'text-emerald-600' : 'text-slate-600 hover:text-emerald-600'
        }`}
      >
        {children}
      </button>
    );
  };
  
  export default NavLink;
  