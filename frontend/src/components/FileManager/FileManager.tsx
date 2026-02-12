import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import AppIcon from '../AppStore/AppIcon';
import './FileManager.css';

interface FileItem {
    name: string;
    path: string;
    isDirectory: boolean;
    size: number;
    mtime: string;
}

const FileManager: React.FC = () => {
    const [currentPath, setCurrentPath] = useState('');
    const [items, setItems] = useState<FileItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedItem, setSelectedItem] = useState<string | null>(null);

    useEffect(() => {
        loadFiles(currentPath);
    }, [currentPath]);

    const loadFiles = async (path: string) => {
        setLoading(true);
        try {
            const response = await api.get(`/files/list?path=${encodeURIComponent(path)}`);
            setItems(response.data.items);
            setSelectedItem(null);
        } catch (error) {
            console.error('Error loading files:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleItemClick = (item: FileItem) => {
        if (item.isDirectory) {
            setCurrentPath(item.path);
        } else {
            console.log('Opening file:', item.name);
            // Handle file preview/download
        }
    };

    const getFileIcon = (item: FileItem) => {
        if (item.isDirectory) return { symbol: 'folder', color: 'blue' as const };

        const ext = item.name.split('.').pop()?.toLowerCase();
        if (['jpg', 'png', 'svg', 'gif', 'webp'].includes(ext!)) return { symbol: 'image', color: 'purple' as const };
        if (['mp4', 'mkv', 'avi'].includes(ext!)) return { symbol: 'movie', color: 'orange' as const };
        if (['mp3', 'wav', 'flac'].includes(ext!)) return { symbol: 'music_note', color: 'pink' as const };
        if (['zip', 'rar', 'tar', 'gz'].includes(ext!)) return { symbol: 'inventory_2', color: 'yellow' as const };
        if (['js', 'ts', 'html', 'css', 'json', 'py'].includes(ext!)) return { symbol: 'code', color: 'cyan' as const };

        return { symbol: 'description', color: 'slate' as const };
    };

    const navigateUp = () => {
        const parts = currentPath.split('/');
        parts.pop();
        setCurrentPath(parts.join('/'));
    };

    const pathParts = currentPath.split('/').filter(p => p !== '');

    return (
        <div className="file-manager">
            <aside className="fm-sidebar">
                <div className="sidebar-section">
                    <h4>Favoritos</h4>
                    <div className={`sidebar-item ${currentPath === '' ? 'active' : ''}`} onClick={() => setCurrentPath('')}>
                        <span className="material-symbols-outlined">home</span>
                        <span>Raíz</span>
                    </div>
                </div>
            </aside>

            <main className="fm-main">
                <header className="fm-toolbar">
                    <button className="action-btn" onClick={navigateUp} disabled={currentPath === ''}>
                        <span className="material-symbols-outlined">arrow_upward</span>
                    </button>
                    <div className="breadcrumb">
                        <span className="breadcrumb-item" onClick={() => setCurrentPath('')}>root</span>
                        {pathParts.map((part, i) => (
                            <React.Fragment key={i}>
                                <span className="breadcrumb-sep">/</span>
                                <span className="breadcrumb-item" onClick={() => setCurrentPath(pathParts.slice(0, i + 1).join('/'))}>
                                    {part}
                                </span>
                            </React.Fragment>
                        ))}
                    </div>
                </header>

                {loading ? (
                    <div className="fm-empty">
                        <div className="loading-spinner" />
                        <p>Cargando archivos...</p>
                    </div>
                ) : items.length > 0 ? (
                    <div className="file-grid">
                        {items.map(item => {
                            const icon = getFileIcon(item);
                            return (
                                <div
                                    key={item.path}
                                    className={`file-item ${selectedItem === item.path ? 'selected' : ''}`}
                                    onClick={() => setSelectedItem(item.path)}
                                    onDoubleClick={() => handleItemClick(item)}
                                >
                                    <div className="file-icon-box">
                                        <AppIcon symbol={icon.symbol} color={icon.color as any} />
                                    </div>
                                    <span className="file-name" title={item.name}>{item.name}</span>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="fm-empty">
                        <span className="material-symbols-outlined">folder_open</span>
                        <p>Esta carpeta está vacía</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default FileManager; export type { FileItem };
