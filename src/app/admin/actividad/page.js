'use client';

import { useState, useEffect } from 'react';
import api from '@/servicios/api';

export default function PaginaActividadAdmin() {
    const [actividad, setActividad] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [filtroAccion, setFiltroAccion] = useState('');

    useEffect(() => {
        const cargar = async () => {
            try {
                const respuesta = await api.get('/admin/actividad');
                setActividad(respuesta.data.datos);
            } catch {
                setError('Error al cargar la actividad.');
            } finally {
                setCargando(false);
            }
        };
        cargar();
    }, []);

    const cargarActividad = async () => {
        try {
            const respuesta = await api.get('/admin/actividad');
            setActividad(respuesta.data.datos);
        } catch {
            setError('Error al cargar la actividad.');
        } finally {
            setCargando(false);
        }
    };

    const actividadFiltrada = filtroAccion
        ? actividad.filter(a => a.accion === filtroAccion)
        : actividad;

    const colorAccion = (accion) => {
        if (accion.includes('crear') || accion.includes('publicar')) return { bg: '#EAF3DE', color: '#3B6D11' };
        if (accion.includes('eliminar')) return { bg: '#FDE8E8', color: '#8B1A1A' };
        if (accion === 'login' || accion === 'logout') return { bg: '#E6F1FB', color: '#0C447C' };
        if (accion.includes('completar') || accion.includes('entregar')) return { bg: '#EEEDFE', color: '#534AB7' };
        return { bg: '#f8f9fa', color: '#6c757d' };
    };

    const accionesUnicas = [...new Set(actividad.map(a => a.accion))];

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    return (
        <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1" style={{ fontWeight: 500 }}>Log de actividad</h2>
                    <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                        {actividadFiltrada.length} registros
                    </p>
                </div>
                <select className="form-select" style={{ maxWidth: 220, borderRadius: 8 }}
                    value={filtroAccion}
                    onChange={(e) => setFiltroAccion(e.target.value)}>
                    <option value="">Todas las acciones</option>
                    {accionesUnicas.map((accion) => (
                        <option key={accion} value={accion}>{accion}</option>
                    ))}
                </select>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {actividadFiltrada.length === 0 ? (
                <div className="text-center py-5">
                    <i className="bi bi-activity" style={{ fontSize: 48, color: '#dee2e6' }}></i>
                    <p className="text-muted mt-3">No hay actividad registrada.</p>
                </div>
            ) : (
                <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                    <div className="card-body p-0">
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead style={{ background: '#f8f9fa' }}>
                                    <tr>
                                        <th className="ps-4 py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Usuario</th>
                                        <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Acción</th>
                                        <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Detalles</th>
                                        <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Fecha</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {actividadFiltrada.map((registro) => {
                                        const colores = colorAccion(registro.accion);
                                        return (
                                            <tr key={registro.id_actividad}>
                                                <td className="ps-4 py-3">
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div style={{
                                                            width: 28, height: 28, borderRadius: '50%',
                                                            background: '#E6F1FB', color: '#185FA5',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            fontSize: 12, fontWeight: 500, flexShrink: 0,
                                                        }}>
                                                            {registro.usuario?.usuario?.charAt(0).toUpperCase()}
                                                        </div>
                                                        <span style={{ fontSize: 14 }}>{registro.usuario?.usuario}</span>
                                                    </div>
                                                </td>
                                                <td className="py-3">
                                                    <span className="badge rounded-pill px-3"
                                                        style={{ background: colores.bg, color: colores.color, fontWeight: 400, fontSize: 11 }}>
                                                        {registro.accion}
                                                    </span>
                                                </td>
                                                <td className="py-3" style={{ fontSize: 13, color: '#6c757d', maxWidth: 300 }}>
                                                    {registro.detalles ?? '—'}
                                                </td>
                                                <td className="py-3" style={{ fontSize: 13, color: '#6c757d', whiteSpace: 'nowrap' }}>
                                                    {new Date(registro.fecha_accion).toLocaleString('es-ES')}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}