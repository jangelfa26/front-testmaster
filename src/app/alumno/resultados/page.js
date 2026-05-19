'use client';

import { useState, useEffect } from 'react';
import { obtenerMisAsignaciones, obtenerResultado } from '@/servicios/api';

export default function PaginaResultadosAlumno() {
    const [asignaciones, setAsignaciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [resultadoDetalle, setResultadoDetalle] = useState(null);
    const [cargandoDetalle, setCargandoDetalle] = useState(false);

    useEffect(() => {
        cargarAsignaciones();
    }, []);

    const cargarAsignaciones = async () => {
        try {
            const respuesta = await obtenerMisAsignaciones();
            setAsignaciones(respuesta.data.datos.filter(a => a.completado));
        } catch {
            setError('Error al cargar los resultados.');
        } finally {
            setCargando(false);
        }
    };

    const verDetalle = async (idResultado) => {
        setCargandoDetalle(true);
        try {
            const respuesta = await obtenerResultado(idResultado);
            setResultadoDetalle(respuesta.data.datos);
        } catch {
            setError('Error al cargar el detalle.');
        } finally {
            setCargandoDetalle(false);
        }
    };

    const calcularPorcentaje = (puntuacion, totalPosible) => {
        if (!totalPosible) return 0;
        return Math.round((puntuacion / totalPosible) * 100);
    };

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    return (
        <div className="container-fluid">
            <div className="mb-4">
                <h2 className="mb-1" style={{ fontWeight: 500 }}>Mis resultados</h2>
                <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                    Historial de tests completados.
                </p>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {asignaciones.length === 0 ? (
                <div className="text-center py-5">
                    <i className="bi bi-bar-chart" style={{ fontSize: 48, color: '#dee2e6' }}></i>
                    <p className="text-muted mt-3">Todavía no has completado ningún test.</p>
                </div>
            ) : (
                <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                    <div className="card-body p-0">
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead style={{ background: '#f8f9fa' }}>
                                    <tr>
                                        <th className="ps-4 py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Test</th>
                                        <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Clase</th>
                                        <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Puntuación</th>
                                        <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Estado</th>
                                        <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {asignaciones.map((asignacion) => {
                                        const resultado = asignacion.resultado;
                                        const porcentaje = resultado
                                            ? calcularPorcentaje(resultado.puntuacion, resultado.total_posible)
                                            : null;
                                        return (
                                            <tr key={asignacion.id_asignacion}>
                                                <td className="ps-4 py-3" style={{ fontSize: 14 }}>
                                                    {asignacion.test?.titulo}
                                                </td>
                                                <td className="py-3" style={{ fontSize: 14, color: '#6c757d' }}>
                                                    {asignacion.clase?.nombre}
                                                </td>
                                                <td className="py-3">
                                                    {resultado ? (
                                                        resultado.estado === 'corregido' ? (
                                                            <span className="badge rounded-pill px-3" style={{
                                                                background: porcentaje >= 50 ? '#EAF3DE' : '#FDE8E8',
                                                                color: porcentaje >= 50 ? '#3B6D11' : '#8B1A1A',
                                                                fontWeight: 400,
                                                            }}>
                                                                {resultado.calificacion_manual !== null
                                                                    ? `${resultado.calificacion_manual}/10`
                                                                    : `${resultado.puntuacion}/${resultado.total_posible} (${porcentaje}%)`
                                                                }
                                                            </span>
                                                        ) : (
                                                            <span className="badge rounded-pill px-3"
                                                                style={{ background: '#FAEEDA', color: '#854F0B', fontWeight: 400 }}>
                                                                Pendiente corrección
                                                            </span>
                                                        )
                                                    ) : (
                                                        <span className="text-muted" style={{ fontSize: 13 }}>—</span>
                                                    )}
                                                </td>
                                                <td className="py-3">
                                                    <span className="badge rounded-pill" style={{
                                                        background: resultado?.estado === 'corregido' ? '#EAF3DE' : '#FAEEDA',
                                                        color: resultado?.estado === 'corregido' ? '#3B6D11' : '#854F0B',
                                                        fontWeight: 400, fontSize: 11,
                                                    }}>
                                                        {resultado?.estado ?? 'entregado'}
                                                    </span>
                                                </td>
                                                <td className="py-3">
                                                    {resultado && (
                                                        <button className="btn btn-sm btn-outline-secondary"
                                                            style={{ borderRadius: 8, fontSize: 12 }}
                                                            onClick={() => verDetalle(resultado.id_resultado)}>
                                                            Ver detalle
                                                        </button>
                                                    )}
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

            {/* Modal detalle */}
            {resultadoDetalle && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
                        <div className="modal-content" style={{ borderRadius: 12, border: 'none' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title">{resultadoDetalle.test?.titulo}</h5>
                                <button className="btn-close" onClick={() => setResultadoDetalle(null)}></button>
                            </div>
                            <div className="modal-body">
                                <div className="row g-3 mb-4">
                                    <div className="col-6">
                                        <div className="p-3 rounded text-center" style={{ background: '#f8f9fa' }}>
                                            <div style={{ fontSize: 24, fontWeight: 500, color: '#185FA5' }}>
                                                {resultadoDetalle.estado === 'corregido'
                                                    ? resultadoDetalle.calificacion_manual !== null
                                                        ? `${resultadoDetalle.calificacion_manual}/10`
                                                        : `${resultadoDetalle.puntuacion}/${resultadoDetalle.total_posible}`
                                                    : '—'
                                                }
                                            </div>
                                            <div style={{ fontSize: 12, color: '#6c757d' }}>Puntuación</div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="p-3 rounded text-center" style={{ background: '#f8f9fa' }}>
                                            <span className="badge rounded-pill px-3" style={{
                                                background: resultadoDetalle.estado === 'corregido' ? '#EAF3DE' : '#FAEEDA',
                                                color: resultadoDetalle.estado === 'corregido' ? '#3B6D11' : '#854F0B',
                                                fontSize: 14, fontWeight: 400,
                                            }}>
                                                {resultadoDetalle.estado}
                                            </span>
                                            <div style={{ fontSize: 12, color: '#6c757d', marginTop: 4 }}>Estado</div>
                                        </div>
                                    </div>
                                </div>

                                {resultadoDetalle.comentario_profesor && (
                                    <div className="p-3 rounded mb-3" style={{ background: '#E6F1FB' }}>
                                        <div style={{ fontSize: 12, color: '#6c757d', marginBottom: 4 }}>
                                            Comentario del profesor
                                        </div>
                                        <p className="mb-0" style={{ fontSize: 14 }}>
                                            {resultadoDetalle.comentario_profesor}
                                        </p>
                                    </div>
                                )}

                                {resultadoDetalle.respuestas && resultadoDetalle.respuestas.length > 0 && (
                                    <div>
                                        <h6 style={{ fontSize: 13, fontWeight: 500, color: '#6c757d', marginBottom: '1rem' }}>
                                            DETALLE DE RESPUESTAS
                                        </h6>
                                        <div className="d-flex flex-column gap-3">
                                            {resultadoDetalle.respuestas.map((respuesta, indice) => (
                                                <div key={respuesta.id_respuesta}
                                                    className="p-3 rounded"
                                                    style={{
                                                        border: `0.5px solid ${respuesta.es_correcta ? '#B5D4A0' : '#F5C2C2'}`,
                                                        background: respuesta.es_correcta ? '#EAF3DE' : '#FDE8E8',
                                                    }}>
                                                    <div className="d-flex align-items-center gap-2 mb-2">
                                                        <i className={`bi bi-${respuesta.es_correcta ? 'check-circle-fill text-success' : 'x-circle-fill text-danger'}`}></i>
                                                        <span style={{ fontSize: 13, fontWeight: 500 }}>
                                                            Pregunta {indice + 1}
                                                        </span>
                                                    </div>
                                                    <p className="mb-1" style={{ fontSize: 14 }}>
                                                        {respuesta.pregunta?.enunciado}
                                                    </p>
                                                    <span style={{ fontSize: 13, color: '#495057' }}>
                                                        Tu respuesta: <strong>{respuesta.opcion?.texto_opcion ?? respuesta.respuesta_texto ?? '—'}</strong>
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}