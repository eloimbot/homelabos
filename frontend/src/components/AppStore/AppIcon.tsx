import React from 'react';
import './AppIcon.css';

export interface AppIconProps {
    symbol: string;
    color?: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'cyan' | 'slate';
}

const AppIcon: React.FC<AppIconProps> = ({ symbol, color = 'blue' }) => {
    return (
        <div className={`app-icon-container ${color}`}>
            <span className="material-symbols-outlined">
                {symbol}
            </span>
        </div>
    );
};

export default AppIcon;
