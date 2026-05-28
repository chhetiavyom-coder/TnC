import { NavLink } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toggleTheme } from '../store/store'
import './Menu.css'
import Compare from './Compare'


const LINKS = [
  { to: '/',         label: 'Home' },
  { to: '/analyzer', label: 'Analyzer' },
  {to:'/compare', label:'Compare'},
  { to: '/tncs',     label: "T&C's" },
  { to: '/cookies',  label: 'Cookies' },
  { to: '/safe',     label: 'Stay Safe' },
]

export default function Menu() {
  const dispatch = useDispatch()
  const mode = useSelector((state) => state.theme.mode)

  return (
    <nav className="menu">
      <NavLink to="/" className="menu-logo">
        Know<span>Clause</span>
      </NavLink>

      <ul className="menu-links">
        {LINKS.map(({ to, label }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) => isActive ? 'menu-link active' : 'menu-link'}
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>

      <button className="theme-toggle" onClick={() => dispatch(toggleTheme())} title="Toggle theme">
        {mode === 'dark' ? '☀️' : '🌙'}
      </button>
    </nav>
  )
}
