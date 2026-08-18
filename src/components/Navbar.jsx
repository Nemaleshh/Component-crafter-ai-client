import React, { useContext } from "react";
import { NavLink, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Bell, Search, Moon, Sun, Hexagon } from "lucide-react";
import './navbar.css';

export default function Navbar() {
    const { user, logout } = useContext(AuthContext);
    const { theme, toggleTheme } = useTheme();

    return (
        <nav className="navbar glass">
            {/* Left: Brand */}
            <div className="nav-brand">
                <Hexagon className="brand-icon" size={24} color="#3B82F6" />
                <Link to="/" className="nav-brand-name">Component Crafter AI</Link>
            </div>
            
            {/* Center: Links */}
            <ul className="nav-links">
                <li className="nav-items"><NavLink to="/dashboard" className="nav-link">Dashboard</NavLink></li>
                <li className="nav-items"><NavLink to="/builder" className="nav-link">Builder</NavLink></li>
                <li className="nav-items"><a href="#" className="nav-link">Templates</a></li>
                <li className="nav-items"><a href="#" className="nav-link">History</a></li>
                <li className="nav-items"><a href="#" className="nav-link">Docs</a></li>
            </ul>

            {/* Right: Actions */}
            <div className="nav-actions">
                <div className="search-bar">
                    <Search size={16} color="#94A3B8" />
                    <input type="text" placeholder="Search..." />
                </div>
                
                <button className="icon-btn" onClick={toggleTheme} title="Toggle theme">
                    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                {user ? (
                    <div className="user-profile" onClick={logout} title="Click to logout">
                        <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || '')}&background=3B82F6&color=fff&rounded=true`} alt="Avatar" />
                    </div>
                ) : (
                    <Link to="/login" className="btn-primary" style={{marginLeft: '8px'}}>Login</Link>
                )}
            </div>
        </nav>
    );
}