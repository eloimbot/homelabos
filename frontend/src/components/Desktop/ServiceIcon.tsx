import React from 'react';
import { Service } from '../../types';
import './ServiceIcon.css';

interface ServiceIconProps {
    service: Service;
    onDoubleClick: () => void;
    onContextMenu: (e: React.MouseEvent) => void;
}

const ServiceIcon: React.FC<ServiceIconProps> = ({ service, onDoubleClick, onContextMenu }) => {
    const getStatusColor = () => {
        switch (service.status) {
            case 'online': return '#4ade80';
            case 'offline': return '#f87171';
            default: return '#94a3b8';
        }
    };

    return (
        <div
            className="service-icon"
            onDoubleClick={onDoubleClick}
            onContextMenu={onContextMenu}
            title={service.description}
        >
            <div className="icon-wrapper">
                {service.icon.startsWith('http') || service.icon.startsWith('/') ? (
                    <img src={service.icon} alt={service.name} className="icon-image" />
                ) : (
                    <div className="icon-placeholder">{service.name.charAt(0).toUpperCase()}</div>
                )}
                <div className="status-indicator" style={{ backgroundColor: getStatusColor() }} />
            </div>
            <span className="icon-label">{service.name}</span>
        </div>
    );
};

export default ServiceIcon;
