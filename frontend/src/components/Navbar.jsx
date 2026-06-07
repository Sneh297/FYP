import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();

    return (
        <nav className="navbar">
            <div className="container">
                <div className="flex justify-between items-center" style={{ width: '100%' }}>
                    <Link to="/" className="nav-brand">
                        RoadGuard
                    </Link>

                </div>
            </div>
        </nav>
    );
};

export default Navbar;
