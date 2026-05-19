'use client';

import { useState, useEffect } from 'react';
import { obtenerMisClases, obtenerResultadosDeClase, obtenerResultado } from '@/servicios/api';
import { corregirManualmente } from '@/servicios/api';

export default function PaginaResultadosProfesor() {
    const [clases, setClases] = useState([]);
    const [claseSeleccionada, setClaseSeleccionada] = useState('');
    const [resultados, setResultados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [cargandoResultados, setCargandoResultados] = useState(false);
    const [error, setError] = useState('');
    const [resultadoDetalle, setResultadoDetalle] = useState(null);
    const [cargandoDetalle, setCargandoDetalle] = useState(false);

    useEffect(() => {
        cargarClases();
    }, []);

    const cargarClases = async () => {
        try {
            const respuesta = await obtenerMisClases();
            setClases(respuesta.data.datos);
        } catch {
            setError('Error al cargar las clases.');
        } finally {
            setCargando(false);
        }
    };

    const manejarSeleccionClase = async (idClase) => {
        setClaseSeleccionada(idClase);
        setResultados([]);
        if (!idClase) return;

        setCargandoResultados(true);
        try {
            const respuesta = await obtenerResultadosDeClase(idClase);
            setResultados(respuesta.data.datos);
        } catch {
            setError('Error al cargar los resultados.');
        } finally {
            setCargandoResultados(false);
        }
    };

    const calcularPorcentaje = (puntuacion, totalPosible) => {
        if (!totalPosible) return 0;
        return Math.round((puntuacion / totalPosible) * 100);
    };

    const colorPorcentaje = (porcentaje) => {
        if (porcentaje >= 75) return { bg: '#EAF3DE', color: '#3B6D11' };
        if (porcentaje >= 50) return { bg: '#FAEEDA', color: '#854F0B' };
        return { bg: '#FDE8E8', color: '#8B1A1A' };
    };

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    const verDetalle = async (idResultado) => {
        setCargandoDetalle(true);
        try {
            const respuesta = await obtenerResultado(idResultado);
            setResultadoDetalle(respuesta.data.datos);
        } catch {
            setError('Error al cargar el detalle del resultado.');
        } finally {
            setCargandoDetalle(false);
        }
    };

    return (
        <div className="container-fluid">
            <div className="mb-4">
                <h2 className="mb-1" style={{ fontWeight: 500 }}>Resultados</h2>
                <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                    Consulta el rendimiento de tus alumnos por clase.
                </p>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {/* Selector de clase */}
            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: 12 }}>
                <div className="card-body p-4">
                    <label className="form-label fw-500">Selecciona una clase</label>
                    <select className="form-select" style={{ maxWidth: 400 }}
                        value={claseSeleccionada}
                        onChange={(e) => manejarSeleccionClase(e.target.value)}>
                        <option value="">— Elige una clase —</option>
                        {clases.map((clase) => (
                            <option key={clase.id_clase} value={clase.id_clase}>
                                {clase.nombre}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Resultados */}
            {cargandoResultados ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                </div>
            ) : claseSeleccionada && resultados.length === 0 ? (
                <div className="text-center py-5">
                    <i className="bi bi-bar-chart" style={{ fontSize: 48, color: '#dee2e6' }}></i>
                    <p className="text-muted mt-3">Todavía no hay resultados en esta clase.</p>
                </div>
            ) : resultados.length > 0 ? (
                <>
                    {/* Estadísticas generales */}
                    <div className="row g-3 mb-4">
                        {[
                            {
                                etiqueta: 'Total entregas',
                                valor: resultados.length,
                                icono: 'journal-check',
                                bg: '#E6F1FB', color: '#185FA5',
                            },
                            {
                                etiqueta: 'Media general',
                                valor: Math.round(
                                    resultados.reduce((suma, r) => suma + calcularPorcentaje(r.puntuacion, r.total_posible), 0)
                                    / resultados.length
                                ) + '%',
                                icono: 'graph-up',
                                bg: '#EAF3DE', color: '#3B6D11',
                            },
                            {
                                etiqueta: 'Aprobados (≥50%)',
                                valor: resultados.filter(r => calcularPorcentaje(r.puntuacion, r.total_posible) >= 50).length,
                                icono: 'check-circle',
                                bg: '#EAF3DE', color: '#3B6D11',
                            },
                            {
                                etiqueta: 'Suspensos (<50%)',
                                valor: resultados.filter(r => calcularPorcentaje(r.puntuacion, r.total_posible) < 50).length,
                                icono: 'x-circle',
                                bg: '#FDE8E8', color: '#8B1A1A',
                            },
                        ].map((stat) => (
                            <div key={stat.etiqueta} className="col-6 col-md-3">
                                <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                                    <div className="card-body p-3">
                                        <div className="d-flex align-items-center gap-3">
                                            <div style={{
                                                width: 40, height: 40, borderRadius: 10,
                                                background: stat.bg, color: stat.color,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            }}>
                                                <i className={`bi bi-${stat.icono}`} style={{ fontSize: 18 }}></i>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: 20, fontWeight: 500 }}>{stat.valor}</div>
                                                <div style={{ fontSize: 12, color: '#6c757d' }}>{stat.etiqueta}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Tabla de resultados */}
                    <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table table-hover mb-0">
                                    <thead style={{ background: '#f8f9fa' }}>
                                        <tr>
                                            <th className="ps-4 py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Alumno</th>
                                            <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Test</th>
                                            <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Puntuación</th>
                                            <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Estado</th>
                                            <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Fecha</th>
                                            <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {resultados.map((resultado) => {
                                            const porcentaje = calcularPorcentaje(resultado.puntuacion, resultado.total_posible);
                                            const colores = colorPorcentaje(porcentaje);
                                            return (
                                                <tr key={resultado.id_resultado}>
                                                    <td className="ps-4 py-3">
                                                        <div className="d-flex align-items-center gap-2">
                                                            <div style={{
                                                                width: 30, height: 30, borderRadius: '50%',
                                                                background: '#E6F1FB', color: '#185FA5',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                fontSize: 12, fontWeight: 500,
                                                            }}>
                                                                {resultado.alumno?.usuario?.charAt(0).toUpperCase()}
                                                            </div>
                                                            <span style={{ fontSize: 14 }}>{resultado.alumno?.usuario}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-3" style={{ fontSize: 14 }}>
                                                        {resultado.test?.titulo}
                                                    </td>
                                                    <td className="py-3">
                                                        <span className="badge rounded-pill px-3"
                                                            style={{ background: colores.bg, color: colores.color, fontWeight: 400 }}>
                                                            {resultado.estado !== 'corregido'
                                                                ? 'Pendiente'
                                                                : resultado.calificacion_manual !== null
                                                                    ? `${resultado.calificacion_manual}/10`
                                                                    : `${resultado.puntuacion}/${resultado.total_posible} (${porcentaje}%)`
                                                            }
                                                        </span>
                                                    </td>
                                                    <td className="py-3">
                                                        <span className="badge rounded-pill" style={{
                                                            background: resultado.estado === 'corregido' ? '#EAF3DE' : '#FAEEDA',
                                                            color: resultado.estado === 'corregido' ? '#3B6D11' : '#854F0B',
                                                            fontWeight: 400, fontSize: 11,
                                                        }}>
                                                            {resultado.estado}
                                                        </span>
                                                    </td>
                                                    <td className="py-3" style={{ fontSize: 13, color: '#6c757d' }}>
                                                        {new Date(resultado.fecha_realizado).toLocaleDateString('es-ES')}
                                                    </td>
                                                    <td className="py-3">
                                                        <button className="btn btn-sm btn-outline-secondary"
                                                            style={{ borderRadius: 8, fontSize: 12 }}
                                                            onClick={() => verDetalle(resultado.id_resultado)}>
                                                            {cargandoDetalle ? (
                                                                <span className="spinner-border spinner-border-sm"></span>
                                                            ) : 'Ver detalle'}
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </>
            ) : null}

            {/* Modal detalle resultado */}
            {resultadoDetalle && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content" style={{ borderRadius: 12, border: 'none' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title">
                                    Resultado — {resultadoDetalle.alumno?.usuario}
                                </h5>
                                <button className="btn-close" onClick={() => setResultadoDetalle(null)}></button>
                            </div>
                            <div className="modal-body">
                                <div className="row g-3 mb-4">
                                    <div className="col-6">
                                        <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                                            <div style={{ fontSize: 12, color: '#6c757d' }}>Test</div>
                                            <div style={{ fontSize: 15, fontWeight: 500 }}>{resultadoDetalle.test?.titulo}</div>
                                        </div>
                                    </div>
                                    <div className="col-3">
                                        <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                                            <div style={{ fontSize: 12, color: '#6c757d' }}>Puntuación</div>
                                            <div style={{ fontSize: 15, fontWeight: 500 }}>
                                                {resultadoDetalle.calificacion_manual !== null
                                                    ? `${resultadoDetalle.calificacion_manual}/10`
                                                    : `${resultadoDetalle.puntuacion}/${resultadoDetalle.total_posible}`
                                                }
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-3">
                                        <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                                            <div style={{ fontSize: 12, color: '#6c757d' }}>Estado</div>
                                            <div style={{ fontSize: 15, fontWeight: 500 }}>{resultadoDetalle.estado}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Corrección manual para tests físicos */}
                                {resultadoDetalle.estado !== 'corregido' && (
                                    <FormularioCorreccionManual
                                        resultado={resultadoDetalle}
                                        alCerrar={() => {
                                            setResultadoDetalle(null);
                                            manejarSeleccionClase(claseSeleccionada);
                                        }}
                                    />
                                )}

                                {resultadoDetalle.comentario_profesor && (
                                    <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                                        <div style={{ fontSize: 12, color: '#6c757d', marginBottom: 4 }}>Comentario del profesor</div>
                                        <p className="mb-0" style={{ fontSize: 14 }}>{resultadoDetalle.comentario_profesor}</p>
                                    </div>
                                )}
                                  {/* Respuestas del alumno */}
            {resultadoDetalle?.respuestas && resultadoDetalle.respuestas.length > 0 && (
                <div className="mb-4">
                    <h6 style={{ fontSize: 12, fontWeight: 500, color: '#6c757d', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                        Respuestas del alumno
                    </h6>
                    <div className="d-flex flex-column gap-2">
                        {resultadoDetalle.respuestas.map((respuesta, indice) => (
                            <div key={respuesta.id_respuesta}
                                className="p-3 rounded"
                                style={{ border: '0.5px solid #dee2e6', background: '#f8f9fa' }}>
                                <div className="d-flex align-items-center gap-2 mb-1">
                                    <span style={{ fontSize: 13, fontWeight: 500 }}>
                                        Pregunta {indice + 1}
                                    </span>
                                    {respuesta.es_correcta === null && (
                                        <span className="badge rounded-pill"
                                            style={{ background: '#FAEEDA', color: '#854F0B', fontSize: 11, fontWeight: 400 }}>
                                            Texto libre — pendiente revisión
                                        </span>
                                    )}
                                    {respuesta.es_correcta === true && (
                                        <span className="badge rounded-pill"
                                            style={{ background: '#EAF3DE', color: '#3B6D11', fontSize: 11, fontWeight: 400 }}>
                                            Correcta
                                        </span>
                                    )}
                                    {respuesta.es_correcta === false && (
                                        <span className="badge rounded-pill"
                                            style={{ background: '#FDE8E8', color: '#8B1A1A', fontSize: 11, fontWeight: 400 }}>
                                            Incorrecta
                                        </span>
                                    )}
                                </div>
                                <p className="mb-1" style={{ fontSize: 13, color: '#495057' }}>
                                    {respuesta.pregunta?.enunciado}
                                </p>
                                <span style={{ fontSize: 13 }}>
                                    <strong>Respuesta: </strong>
                                    {respuesta.respuesta_texto
                                        ? respuesta.respuesta_texto
                                        : respuesta.opcion?.texto_opcion ?? '— sin responder —'
                                    }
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

function FormularioCorreccionManual({ resultado, alCerrar }) {
    const [calificacion, setCalificacion] = useState('');
    const [comentario, setComentario] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    const manejarEnvio = async (e) => {
        e.preventDefault();
        setGuardando(true);
        setError('');
        try {
            await corregirManualmente(resultado.id_resultado, {
                calificacion_manual: parseFloat(calificacion),
                comentario_profesor: comentario || null,
            });
            alCerrar();
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al guardar la calificación.');
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="p-3 rounded mb-3" style={{ border: '0.5px solid #dee2e6' }}>
            <h6 style={{ fontSize: 14, fontWeight: 500, marginBottom: '1rem' }}>
                Introducir calificación manual
            </h6>
            {error && <div className="alert alert-danger py-2" style={{ fontSize: 13 }}>{error}</div>}
            <form onSubmit={manejarEnvio}>
                <div className="row g-3">
                    <div className="col-4">
                        <label className="form-label" style={{ fontSize: 13 }}>Nota (0-10)</label>
                        <input type="number" className="form-control" min="0" max="10" step="0.1"
                            value={calificacion}
                            onChange={(e) => setCalificacion(e.target.value)}
                            required />
                    </div>
                    <div className="col-8">
                        <label className="form-label" style={{ fontSize: 13 }}>Comentario</label>
                        <input type="text" className="form-control"
                            placeholder="Observaciones opcionales..."
                            value={comentario}
                            onChange={(e) => setComentario(e.target.value)} />
                    </div>
                </div>
                <button type="submit" className="btn btn-primary btn-sm mt-3"
                    style={{ borderRadius: 8 }} disabled={guardando}>
                    {guardando ? 'Guardando...' : 'Guardar calificación'}
                </button>
            </form>
        </div>
    );
}