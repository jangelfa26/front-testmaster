'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { obtenerClase, obtenerAlumnosDeClase, expulsarAlumnoDeClase } from '@/servicios/api';
import Link from 'next/link';

export default function PaginaDetalleClase() {
    const { idClase } = useParams();
    const [clase, setClase]     = useState(null);
    const [alumnos, setAlumnos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError]     = useState('');

    useEffect(() => {
        cargarClase();
    }, [idClase]);

    const cargarClase = async () => {
        try {
            const [respClase, respAlumnos] = await Promise.all([
                obtenerClase(idClase),
                obtenerAlumnosDeClase(idClase),
            ]);
            setClase(respClase.data.datos);
            setAlumnos(respAlumnos.data.datos);
        } catch {
            setError('Error al cargar la clase.');
        } finally {
            setCargando(false);
        }
    };

    const expulsarAlumno = async (idUsuario, nombreAlumno) => {
        if (!confirm(`¿Eliminar a "${nombreAlumno}" de la clase?`)) return;
        try {
            await expulsarAlumnoDeClase(idClase, idUsuario);
            setAlumnos(alumnos.filter(alumno => alumno.id_usuario !== idUsuario));
        } catch {
            setError('Error al expulsar al alumno.');
        }
    };

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    if (!clase) return <div className="alert alert-danger">{error}</div>;

    return (
        <div className="container-fluid">
            {/* Cabecera */}
            <div className="d-flex align-items-center gap-3 mb-4">
                <Link href="/profesor/clases" className="btn btn-sm btn-outline-secondary" style={{ borderRadius: 8 }}>
                    <i className="bi bi-arrow-left"></i>
                </Link>
                <div>
                    <h2 className="mb-0" style={{ fontWeight: 500 }}>{clase.nombre}</h2>
                    {clase.categoria && (
                        <span className="text-muted" style={{ fontSize: 14 }}>{clase.categoria.nombre}</span>
                    )}
                </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="row g-4">
                {/* Info clase */}
                <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                        <div className="card-body p-4">
                            <h6 className="text-muted mb-3" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
                                Información
                            </h6>
                            {clase.descripcion && (
                                <p className="text-muted mb-3" style={{ fontSize: 14 }}>{clase.descripcion}</p>
                            )}
                            <div className="p-3 rounded mb-3" style={{ background: '#f8f9fa' }}>
                                <div className="text-muted mb-1" style={{ fontSize: 12 }}>Código de unión</div>
                                <div className="fw-bold" style={{ fontSize: 20, letterSpacing: 3, color: '#185FA5' }}>
                                    {clase.codigo_union}
                                </div>
                                <div className="text-muted mt-1" style={{ fontSize: 11 }}>
                                    Comparte este código con tus alumnos
                                </div>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="text-muted" style={{ fontSize: 14 }}>Total alumnos</span>
                                <strong>{alumnos.length}</strong>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Lista alumnos */}
                <div className="col-12 col-md-8">
                    <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                        <div className="card-body p-4">
                            <h6 className="text-muted mb-3" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
                                Alumnos ({alumnos.length})
                            </h6>
                            {alumnos.length === 0 ? (
                                <div className="text-center py-4">
                                    <i className="bi bi-people" style={{ fontSize: 36, color: '#dee2e6' }}></i>
                                    <p className="text-muted mt-2 mb-0">Ningún alumno se ha unido todavía.</p>
                                </div>
                            ) : (
                                <div className="d-flex flex-column gap-2">
                                    {alumnos.map((alumno) => (
                                        <div key={alumno.id_usuario}
                                             className="d-flex align-items-center justify-content-between p-3 rounded"
                                             style={{ border: '0.5px solid #dee2e6' }}>
                                            <div className="d-flex align-items-center gap-3">
                                                <div style={{
                                                    width: 36, height: 36, borderRadius: '50%',
                                                    background: '#E6F1FB', color: '#185FA5',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontWeight: 500,
                                                }}>
                                                    {alumno.usuario.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: 14, fontWeight: 500 }}>{alumno.usuario}</div>
                                                    <div style={{ fontSize: 12, color: '#6c757d' }}>{alumno.email}</div>
                                                </div>
                                            </div>
                                            <button className="btn btn-sm btn-outline-danger"
                                                    style={{ borderRadius: 8 }}
                                                    onClick={() => expulsarAlumno(alumno.id_usuario, alumno.usuario)}>
                                                <i className="bi bi-person-x"></i>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}