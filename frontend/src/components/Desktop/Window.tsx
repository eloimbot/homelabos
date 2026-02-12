import React, { useState } from 'react';
import './Window.css';

interface WindowProps {
    id: string;
    title: string;
    children: React.ReactNode;
    onClose: () => void;
    onMinimize?: () => void;
    initialPosition?: { x: number; y: number };
    initialSize?: { width: number; height: number };
    onFocus?: () => void;
    zIndex?: number;
}

const Window: React.FC<WindowProps> = ({
    title,
    children,
    onClose,
    onMinimize,
    initialPosition = { x: 100, y: 100 },
    initialSize = { width: 800, height: 600 },
    onFocus,
    zIndex = 1
}) => {
    const [position, setPosition] = useState(initialPosition);
    const [size, setSize] = useState(initialSize);
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [isMaximized, setIsMaximized] = useState(false);
    const [prevState, setPrevState] = useState({ position: initialPosition, size: initialSize });

    const handleMouseDown = (e: React.MouseEvent) => {
        if ((e.target as HTMLElement).closest('.window-controls')) return;

        setIsDragging(true);
        setDragStart({
            x: e.clientX - position.x,
            y: e.clientY - position.y
        });
        onFocus?.();
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (isDragging && !isMaximized) {
            setPosition({
                x: e.clientX - dragStart.x,
                y: Math.max(0, e.clientY - dragStart.y)
            });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        setIsResizing(false);
    };

    const handleMaximize = () => {
        if (isMaximized) {
            setPosition(prevState.position);
            setSize(prevState.size);
        } else {
            setPrevState({ position, size });
            setPosition({ x: 0, y: 0 });
            setSize({ width: window.innerWidth, height: window.innerHeight - 0 }); // Full screen
        }
        setIsMaximized(!isMaximized);
    };

    React.useEffect(() => {
        if (isDragging || isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging, isResizing, dragStart]);

    return (
        <div
            className={`window ${isMaximized ? 'maximized' : ''}`}
            style={{
                left: position.x,
                top: position.y,
                width: size.width,
                height: size.height,
                zIndex
            }}
            onClick={onFocus}
        >
            <div className="window-titlebar" onMouseDown={handleMouseDown}>
                <div className="window-header-left">
                    <div className="window-controls">
                        <button
                            className="control-dot close"
                            onClick={(e) => { e.stopPropagation(); onClose(); }}
                            title="Cerrar"
                        />
                        <button
                            className="control-dot minimize"
                            onClick={(e) => { e.stopPropagation(); onMinimize && onMinimize(); }}
                            title="Minimizar"
                        />
                        <button
                            className="control-dot maximize"
                            onClick={(e) => { e.stopPropagation(); handleMaximize(); }}
                            title="Maximizar"
                        />
                    </div>
                    <span className="window-title">
                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>grid_view</span>
                        {title}
                    </span>
                </div>
                <div className="window-actions">
                    <span className="material-symbols-outlined" style={{ fontSize: '18px', cursor: 'pointer' }}>search</span>
                    <span className="material-symbols-outlined" style={{ fontSize: '18px', cursor: 'pointer' }}>settings</span>
                </div>
            </div>
            <div className="window-content">
                {children}
            </div>
        </div>
    );
};

export default Window;
