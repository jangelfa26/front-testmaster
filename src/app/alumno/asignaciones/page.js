'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { obtenerMisAsignaciones, descargarPDFDeTest } from '@/servicios/api';
import Link from 'next/link';
import { Suspense } from 'react';


function ContenidoAsignaciones() {
    const searchParams = useSearchParams();
    const filtroClase = searchParams.get('clase');
    const [asignaciones, setAsignaciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        cargarAsignaciones();
    }, []);

    const cargarAsignaciones = async () => {
        try {
            const respuesta = await obtenerMisAsignaciones();
            setAsignaciones(respuesta.data.datos);
        } catch {
            setError('Error al cargar las asignaciones.');
        } finally {
            setCargando(false);
        }
    };

    const asignacionesFiltradas = filtroClase
        ? asignaciones.filter(a => String(a.id_clase) === filtroClase)
        : asignaciones;

    const estaDisponible = (asignacion) => {
        if (asignacion.completado) return false;
        if (asignacion.fecha_limite && new Date(asignacion.fecha_limite) < new Date()) return false;
        return true;
    };

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    return (
        <div className="container-fluid">
            <div className="mb-4">
                <h2 className="mb-1" style={{ fontWeight: 500 }}>Mis tests</h2>
                <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                    Tests asignados por tus profesores.
                </p>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {asignacionesFiltradas.length === 0 ? (
                <div className="text-center py-5">
                    <i className="bi bi-journal-text" style={{ fontSize: 48, color: '#dee2e6' }}></i>
                    <p className="text-muted mt-3">No tienes tests asignados todavía.</p>
                </div>
            ) : (
                <div className="row g-3">
                    {asignacionesFiltradas.map((asignacion) => {
                        const disponible = estaDisponible(asignacion);
                        return (
                            <div key={asignacion.id_asignacion} className="col-12 col-md-6 col-xl-4">
                                <div className="card border-0 shadow-sm h-100" style={{ borderRadius: 12 }}>
                                    <div className="card-body p-4">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <span className="badge rounded-pill" style={{
                                                background: asignacion.test?.formato === 'digital' ? '#E6F1FB' : '#FAEEDA',
                                                color: asignacion.test?.formato === 'digital' ? '#0C447C' : '#854F0B',
                                                fontWeight: 400, fontSize: 11,
                                            }}>
                                                <i className={`bi bi-${asignacion.test?.formato === 'digital' ? 'laptop' : 'file-earmark-pdf'} me-1`}></i>
                                                {asignacion.test?.formato}
                                            </span>
                                            <span className="badge rounded-pill" style={{
                                                background: asignacion.completado ? '#EAF3DE' : disponible ? '#E6F1FB' : '#f8f9fa',
                                                color: asignacion.completado ? '#3B6D11' : disponible ? '#0C447C' : '#6c757d',
                                                fontWeight: 400, fontSize: 11,
                                            }}>
                                                {asignacion.completado ? 'Completado' : disponible ? 'Pendiente' : 'Expirado'}
                                            </span>
                                        </div>

                                        <h5 className="mb-1 mt-2" style={{ fontSize: 15, fontWeight: 500 }}>
                                            {asignacion.test?.titulo}
                                        </h5>

                                        <div className="d-flex flex-column gap-1 mb-3"
                                            style={{ fontSize: 12, color: '#6c757d' }}>
                                            <span><i className="bi bi-people me-1"></i>{asignacion.clase?.nombre}</span>
                                            {asignacion.fecha_limite && (
                                                <span>
                                                    <i className="bi bi-calendar me-1"></i>
                                                    Límite: {new Date(asignacion.fecha_limite).toLocaleDateString('es-ES')}
                                                </span>
                                            )}
                                            {asignacion.test?.tiempo_limite_segundos && (
                                                <span>
                                                    <i className="bi bi-clock me-1"></i>
                                                    {Math.round(asignacion.test.tiempo_limite_segundos / 60)} minutos
                                                </span>
                                            )}
                                        </div>

                                        {asignacion.completado ? (
                                            <Link href={`/alumno/resultados?asignacion=${asignacion.id_asignacion}`}
                                                className="btn btn-sm btn-outline-primary w-100"
                                                style={{ borderRadius: 8 }}>
                                                <i className="bi bi-bar-chart me-1"></i>Ver resultado
                                            </Link>
                                        ) : disponible && asignacion.test?.formato === 'digital' ? (
                                            <Link href={`/alumno/realizar/${asignacion.test.id_test}`}
                                                className="btn btn-sm btn-primary w-100"
                                                style={{ borderRadius: 8 }}>
                                                <i className="bi bi-play-fill me-1"></i>Realizar test
                                            </Link>
                                        ) : disponible && asignacion.test?.formato === 'fisico' ? (
                                            <BtnDescargarPDF idTest={asignacion.test.id_test} />
                                        ) : (
                                            <button className="btn btn-sm btn-outline-secondary w-100"
                                                disabled style={{ borderRadius: 8 }}>
                                                No disponible
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function BtnDescargarPDF({ idTest }) {
    const [descargando, setDescargando] = useState(false);
    const [error, setError] = useState('');

    const descargar = async () => {
        setDescargando(true);
        setError('');
        try {
            const respuesta = await descargarPDFDeTest(idTest);
            const url = respuesta.data.datos.url;
            // Abrir en nueva pestaña para descargar
            window.open(url, '_blank');
        } catch {
            setError('No se pudo descargar el PDF.');
        } finally {
            setDescargando(false);
        }
    };

    return (
        <div>
            <button className="btn btn-sm btn-outline-primary w-100"
                style={{ borderRadius: 8 }}
                onClick={descargar}
                disabled={descargando}>
                {descargando
                    ? <><span className="spinner-border spinner-border-sm me-1"></span>Descargando...</>
                    : <><i className="bi bi-download me-1"></i>Descargar PDF</>
                }
            </button>
            {error && <div style={{ fontSize: 11, color: '#8B1A1A', marginTop: 4 }}>{error}</div>}
        </div>
    );
}

export default function PaginaAsignacionesAlumno() {
    return (
        <Suspense fallback={<div className="d-flex justify-content-center py-5"><div className="spinner-border text-primary"></div></div>}>
            <ContenidoAsignaciones />
        </Suspense>
    );
}