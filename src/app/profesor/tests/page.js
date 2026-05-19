'use client';

import { useState, useEffect } from 'react';
import { obtenerMisTests, eliminarTest, publicarTest, duplicarTest, descargarPDFDeTest } from '@/servicios/api';
import Link from 'next/link';

export default function PaginaTestsProfesor() {
    const [tests, setTests]       = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError]       = useState('');

    useEffect(() => { cargarTests(); }, []);

    const cargarTests = async () => {
        try {
            const respuesta = await obtenerMisTests();
            setTests(respuesta.data.datos);
        } catch {
            setError('Error al cargar los tests.');
        } finally {
            setCargando(false);
        }
    };

    const eliminarTestConfirmado = async (idTest, tituloTest) => {
        if (!confirm(`¿Eliminar el test "${tituloTest}"?`)) return;
        try {
            await eliminarTest(idTest);
            cargarTests();
        } catch {
            setError('Error al eliminar el test.');
        }
    };

    const publicarTestConfirmado = async (idTest, tituloTest) => {
        if (!confirm(`¿Publicar "${tituloTest}"? Una vez publicado no podrás editar sus preguntas.`)) return;
        try {
            await publicarTest(idTest);
            cargarTests();
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al publicar el test.');
        }
    };

    const duplicarTestConfirmado = async (idTest) => {
        try {
            await duplicarTest(idTest);
            cargarTests();
        } catch {
            setError('Error al duplicar el test.');
        }
    };

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    return (
        <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1" style={{ fontWeight: 500 }}>Mis tests</h2>
                    <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                        {tests.length} {tests.length === 1 ? 'test' : 'tests'} creados
                    </p>
                </div>
                <Link href="/profesor/tests/crear"
                      className="btn btn-primary" style={{ borderRadius: 8 }}>
                    <i className="bi bi-plus-lg me-2"></i>Nuevo test
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {tests.length === 0 ? (
                <div className="text-center py-5">
                    <i className="bi bi-journal-text" style={{ fontSize: 48, color: '#dee2e6' }}></i>
                    <p className="text-muted mt-3">Todavía no has creado ningún test.</p>
                    <Link href="/profesor/tests/crear" className="btn btn-primary">
                        Crear mi primer test
                    </Link>
                </div>
            ) : (
                <div className="row g-3">
                    {tests.map((test) => (
                        <div key={test.id_test} className="col-12 col-md-6 col-xl-4">
                            <div className="card border-0 shadow-sm h-100" style={{ borderRadius: 12 }}>
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <div className="d-flex gap-2">
                                            <span className="badge rounded-pill" style={{
                                                background: test.formato === 'digital' ? '#E6F1FB' : '#FAEEDA',
                                                color: test.formato === 'digital' ? '#0C447C' : '#854F0B',
                                                fontWeight: 400, fontSize: 11,
                                            }}>
                                                <i className={`bi bi-${test.formato === 'digital' ? 'laptop' : 'file-earmark-pdf'} me-1`}></i>
                                                {test.formato}
                                            </span>
                                            <span className="badge rounded-pill" style={{
                                                background: '#f8f9fa', color: '#6c757d',
                                                fontWeight: 400, fontSize: 11,
                                            }}>
                                                {test.tipo}
                                            </span>
                                        </div>
                                        <span className="badge rounded-pill" style={{
                                            background: test.publicado ? '#EAF3DE' : '#f8f9fa',
                                            color: test.publicado ? '#3B6D11' : '#6c757d',
                                            fontWeight: 400, fontSize: 11,
                                        }}>
                                            {test.publicado ? 'Publicado' : 'Borrador'}
                                        </span>
                                    </div>

                                    <h5 className="mb-1 mt-2" style={{ fontSize: 15, fontWeight: 500 }}>
                                        {test.titulo}
                                    </h5>
                                    {test.descripcion && (
                                        <p className="text-muted mb-2" style={{ fontSize: 13 }}>{test.descripcion}</p>
                                    )}

                                    <div className="d-flex gap-3 mb-3" style={{ fontSize: 12, color: '#6c757d' }}>
                                        <span><i className="bi bi-question-circle me-1"></i>{test.total_preguntas} preguntas</span>
                                        {test.tiempo_limite_segundos && (
                                            <span><i className="bi bi-clock me-1"></i>{Math.round(test.tiempo_limite_segundos / 60)} min</span>
                                        )}
                                    </div>

                                    <div className="d-flex gap-2 flex-wrap">
                                        {!test.publicado && (
                                            <Link href={`/profesor/tests/${test.id_test}/preguntas`}
                                                  className="btn btn-sm btn-primary flex-grow-1"
                                                  style={{ borderRadius: 8 }}>
                                                <i className="bi bi-pencil me-1"></i>Editar
                                            </Link>
                                        )}
                                        {!test.publicado && test.total_preguntas > 0 && test.formato === 'digital' && (
                                            <button className="btn btn-sm btn-success flex-grow-1"
                                                    style={{ borderRadius: 8 }}
                                                    onClick={() => publicarTestConfirmado(test.id_test, test.titulo)}>
                                                <i className="bi bi-send me-1"></i>Publicar
                                            </button>
                                        )}
                                        {test.publicado && test.formato === 'digital' && (
                                            <Link href={`/profesor/tests/${test.id_test}/asignar`}
                                                  className="btn btn-sm btn-success flex-grow-1"
                                                  style={{ borderRadius: 8 }}>
                                                <i className="bi bi-send me-1"></i>Asignar
                                            </Link>
                                        )}
                                        {test.publicado && test.formato === 'fisico' && (
                                            <>
                                                <Link href={`/profesor/tests/${test.id_test}/asignar`}
                                                      className="btn btn-sm btn-success flex-grow-1"
                                                      style={{ borderRadius: 8 }}>
                                                    <i className="bi bi-send me-1"></i>Asignar
                                                </Link>
                                                <BtnDescargarPDFProfesor idTest={test.id_test} />
                                            </>
                                        )}
                                        <button className="btn btn-sm btn-outline-secondary"
                                                style={{ borderRadius: 8 }}
                                                title="Duplicar"
                                                onClick={() => duplicarTestConfirmado(test.id_test)}>
                                            <i className="bi bi-copy"></i>
                                        </button>
                                        <button className="btn btn-sm btn-outline-danger"
                                                style={{ borderRadius: 8 }}
                                                onClick={() => eliminarTestConfirmado(test.id_test, test.titulo)}>
                                            <i className="bi bi-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function BtnDescargarPDFProfesor({ idTest }) {
    const [descargando, setDescargando] = useState(false);
    const [error, setError]             = useState('');

    const descargar = async () => {
        setDescargando(true);
        setError('');
        try {
            const respuesta = await descargarPDFDeTest(idTest);
            window.open(respuesta.data.datos.url, '_blank');
        } catch {
            setError('No se pudo descargar el PDF.');
        } finally {
            setDescargando(false);
        }
    };

    return (
        <div>
            <button className="btn btn-sm btn-outline-secondary"
                    style={{ borderRadius: 8 }}
                    onClick={descargar}
                    disabled={descargando}
                    title="Descargar PDF">
                {descargando
                    ? <span className="spinner-border spinner-border-sm"></span>
                    : <i className="bi bi-download"></i>
                }
            </button>
            {error && <div style={{ fontSize: 11, color: '#8B1A1A', marginTop: 2 }}>{error}</div>}
        </div>
    );
}