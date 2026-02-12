import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Service } from '../../types';
import './ServiceManager.css';

interface ServiceManagerProps {
    onUpdate: () => void;
}

const ServiceManager: React.FC<ServiceManagerProps> = ({ onUpdate }) => {
    const [services, setServices] = useState<Service[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [editingService, setEditingService] = useState<Service | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        url: '',
        icon: '',
        description: '',
        category: 'general'
    });

    useEffect(() => {
        loadServices();
    }, []);

    const loadServices = async () => {
        try {
            const response = await api.get('/services');
            setServices(response.data);
        } catch (error) {
            console.error('Error loading services:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (editingService) {
                await api.put(`/services/${editingService.id}`, formData);
            } else {
                await api.post('/services', formData);
            }

            resetForm();
            loadServices();
            onUpdate();
        } catch (error) {
            console.error('Error saving service:', error);
        }
    };

    const handleEdit = (service: Service) => {
        setEditingService(service);
        setFormData({
            name: service.name,
            url: service.url,
            icon: service.icon,
            description: service.description,
            category: service.category
        });
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Estás seguro de eliminar este servicio?')) return;

        try {
            await api.delete(`/services/${id}`);
            loadServices();
            onUpdate();
        } catch (error) {
            console.error('Error deleting service:', error);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            url: '',
            icon: '',
            description: '',
            category: 'general'
        });
        setEditingService(null);
        setShowForm(false);
    };

    const getStatusBadge = (status: string) => {
        const badges = {
            online: { text: 'Online', class: 'status-online' },
            offline: { text: 'Offline', class: 'status-offline' },
            unknown: { text: 'Desconocido', class: 'status-unknown' }
        };
        return badges[status as keyof typeof badges] || badges.unknown;
    };

    return (
        <div className="service-manager">
            <div className="manager-header">
                <h2>Gestión de Servicios</h2>
                <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancelar' : '+ Nuevo Servicio'}
                </button>
            </div>

            {showForm && (
                <form className="service-form" onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Nombre *</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                                placeholder="Mi Servicio"
                            />
                        </div>

                        <div className="form-group">
                            <label>URL *</label>
                            <input
                                type="url"
                                value={formData.url}
                                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                                required
                                placeholder="https://ejemplo.com"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Icono (URL)</label>
                            <input
                                type="text"
                                value={formData.icon}
                                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                placeholder="https://ejemplo.com/icon.png"
                            />
                        </div>

                        <div className="form-group">
                            <label>Categoría</label>
                            <select
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            >
                                <option value="general">General</option>
                                <option value="media">Media</option>
                                <option value="network">Red</option>
                                <option value="storage">Almacenamiento</option>
                                <option value="monitoring">Monitoreo</option>
                                <option value="other">Otro</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Descripción</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Descripción del servicio..."
                            rows={3}
                        />
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-secondary" onClick={resetForm}>
                            Cancelar
                        </button>
                        <button type="submit" className="btn-primary">
                            {editingService ? 'Actualizar' : 'Crear'} Servicio
                        </button>
                    </div>
                </form>
            )}

            <div className="services-list">
                {services.length === 0 ? (
                    <div className="empty-state">
                        <p>No hay servicios configurados</p>
                        <button className="btn-primary" onClick={() => setShowForm(true)}>
                            Agregar primer servicio
                        </button>
                    </div>
                ) : (
                    <table className="services-table">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>URL</th>
                                <th>Categoría</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {services.map(service => {
                                const badge = getStatusBadge(service.status);
                                return (
                                    <tr key={service.id}>
                                        <td>
                                            <div className="service-name">
                                                {service.icon && (
                                                    <img src={service.icon} alt="" className="service-icon-small" />
                                                )}
                                                <span>{service.name}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <a href={service.url} target="_blank" rel="noopener noreferrer" className="service-url">
                                                {service.url}
                                            </a>
                                        </td>
                                        <td>{service.category}</td>
                                        <td>
                                            <span className={`status-badge ${badge.class}`}>
                                                {badge.text}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button className="btn-icon" onClick={() => handleEdit(service)} title="Editar">
                                                    ✏️
                                                </button>
                                                <button className="btn-icon" onClick={() => handleDelete(service.id)} title="Eliminar">
                                                    🗑️
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default ServiceManager;
