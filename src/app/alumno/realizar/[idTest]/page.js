'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { obtenerTestParaRealizar, entregarRespuestasTest } from '@/servicios/api';

export default function PaginaRealizarTest() {
    const { idTest } = useParams();
    const router = useRouter();

    const [test, setTest] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [preguntaActual, setPreguntaActual] = useState(0);
    const [respuestas, setRespuestas] = useState({});
    const [tiempoRestante, setTiempoRestante] = useState(null);
    const [entregando, setEntregando] = useState(false);
    const [entregado, setEntregado] = useState(false);
    const [resultado, setResultado] = useState(null);
    const tiempoInicioRef = useRef({});

    useEffect(() => {
        cargarTest();
    }, [idTest]);

    // Temporizador
    useEffect(() => {
        if (!tiempoRestante) return;

        const intervalo = setInterval(() => {
            setTiempoRestante(prev => {
                if (prev <= 1) {
                    clearInterval(intervalo);
                    entregarAutomaticamente();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(intervalo);
    }, [tiempoRestante]);

    const cargarTest = async () => {
        try {
            const respuesta = await obtenerTestParaRealizar(idTest);
            const datosTest = respuesta.data.datos;
            setTest(datosTest);
            if (datosTest.tiempo_limite_segundos) {
                setTiempoRestante(datosTest.tiempo_limite_segundos);
            }
            // Inicializar tiempo de inicio por pregunta
            tiempoInicioRef.current[0] = Date.now();
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al cargar el test.');
        } finally {
            setCargando(false);
        }
    };

    const manejarRespuesta = (idPregunta, idOpcion) => {
        setRespuestas(prev => ({ ...prev, [idPregunta]: idOpcion }));
    };

    const irAPregunta = (indice) => {
        tiempoInicioRef.current[indice] = Date.now();
        setPreguntaActual(indice);
    };

    const preguntaSiguiente = () => {
        if (preguntaActual < test.preguntas.length - 1) {
            irAPregunta(preguntaActual + 1);
        }
    };

    const preguntaAnterior = () => {
        if (preguntaActual > 0) {
            irAPregunta(preguntaActual - 1);
        }
    };

    const construirRespuestasParaEnviar = useCallback(() => {
        return test.preguntas.map((pregunta) => {
            const respuesta = respuestas[pregunta.id_pregunta];
            const esTextoLibre = pregunta.tipo_pregunta === 'texto_libre';
            return {
                id_pregunta: pregunta.id_pregunta,
                id_opcion: esTextoLibre ? null : (respuesta ?? null),
                respuesta_texto: esTextoLibre ? (respuesta ?? null) : null,
                tiempo_respuesta_ms: tiempoInicioRef.current[pregunta.id_pregunta]
                    ? Date.now() - tiempoInicioRef.current[pregunta.id_pregunta]
                    : null,
            };
        });
    }, [test, respuestas]);

    const entregarTest = async () => {
        if (!confirm('¿Entregar el test? No podrás modificar tus respuestas.')) return;
        await enviarRespuestas();
    };

    const entregarAutomaticamente = useCallback(async () => {
        await enviarRespuestas();
    }, [construirRespuestasParaEnviar]);

    const enviarRespuestas = async () => {
        if (entregando) return;
        setEntregando(true);
        try {
            const respuestasParaEnviar = construirRespuestasParaEnviar();
            const respuesta = await entregarRespuestasTest(idTest, {
                respuestas: respuestasParaEnviar,
            });
            setResultado(respuesta.data.datos);
            setEntregado(true);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al entregar el test.');
            setEntregando(false);
        }
    };

    const formatearTiempo = (segundos) => {
        const minutos = Math.floor(segundos / 60);
        const segs = segundos % 60;
        return `${String(minutos).padStart(2, '0')}:${String(segs).padStart(2, '0')}`;
    };

    const colorTemporizador = () => {
        if (!tiempoRestante || !test?.tiempo_limite_segundos) return '#185FA5';
        const porcentaje = tiempoRestante / test.tiempo_limite_segundos;
        if (porcentaje > 0.5) return '#3B6D11';
        if (porcentaje > 0.25) return '#854F0B';
        return '#8B1A1A';
    };

    const preguntasRespondidas = Object.keys(respuestas).length;

    // ── Pantalla de carga ────────────────────────────────────────────────
    if (cargando) return (
        <div className="min-vh-100 d-flex justify-content-center align-items-center"
            style={{ background: '#f8f9fa' }}>
            <div className="text-center">
                <div className="spinner-border text-primary mb-3"></div>
                <p className="text-muted">Cargando test...</p>
            </div>
        </div>
    );

    if (error) return (
        <div className="min-vh-100 d-flex justify-content-center align-items-center"
            style={{ background: '#f8f9fa' }}>
            <div className="text-center">
                <i className="bi bi-exclamation-circle" style={{ fontSize: 48, color: '#dee2e6' }}></i>
                <p className="text-muted mt-3">{error}</p>
                <button className="btn btn-outline-secondary mt-2"
                    onClick={() => router.push('/alumno/asignaciones')}>
                    Volver
                </button>
            </div>
        </div>
    );

    // ── Pantalla de resultado ────────────────────────────────────────────
    if (entregado && resultado) return (
        <div className="min-vh-100 d-flex justify-content-center align-items-center"
            style={{ background: '#f8f9fa' }}>
            <div className="card border-0 shadow" style={{ borderRadius: 16, maxWidth: 480, width: '100%', margin: '2rem' }}>
                <div className="card-body p-5 text-center">

                    {resultado.estado === 'entregado' ? (
                        <>
                            <div style={{
                                width: 72, height: 72, borderRadius: '50%',
                                background: '#E6F1FB', color: '#185FA5',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 32, margin: '0 auto 1.5rem',
                            }}>
                                <i className="bi bi-hourglass-split"></i>
                            </div>
                            <h3 style={{ fontWeight: 500, marginBottom: '0.5rem' }}>Test entregado</h3>
                            <p className="text-muted mb-4" style={{ fontSize: 14 }}>
                                Tu test contiene preguntas de texto libre que requieren revisión del profesor.
                                Tu resultado estará disponible cuando el profesor lo corrija.
                            </p>
                        </>
                    ) : (
                        <>
                            <div style={{
                                width: 72, height: 72, borderRadius: '50%',
                                background: resultado.porcentaje >= 50 ? '#EAF3DE' : '#FDE8E8',
                                color: resultado.porcentaje >= 50 ? '#3B6D11' : '#8B1A1A',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 32, margin: '0 auto 1.5rem',
                            }}>
                                <i className={`bi bi-${resultado.porcentaje >= 50 ? 'check-lg' : 'x-lg'}`}></i>
                            </div>
                            <h3 style={{ fontWeight: 500, marginBottom: '0.5rem' }}>
                                {resultado.porcentaje >= 50 ? '¡Aprobado!' : 'Suspenso'}
                            </h3>
                            <p className="text-muted mb-4" style={{ fontSize: 14 }}>{test.titulo}</p>
                            <div className="row g-3 mb-4">
                                <div className="col-4">
                                    <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                                        <div style={{ fontSize: 24, fontWeight: 500, color: '#185FA5' }}>
                                            {resultado.puntuacion}/{resultado.total_posible}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#6c757d' }}>Respuestas</div>
                                    </div>
                                </div>
                                <div className="col-4">
                                    <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                                        <div style={{ fontSize: 24, fontWeight: 500, color: '#185FA5' }}>
                                            {resultado.porcentaje}%
                                        </div>
                                        <div style={{ fontSize: 12, color: '#6c757d' }}>Nota</div>
                                    </div>
                                </div>
                                <div className="col-4">
                                    <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                                        <div style={{ fontSize: 24, fontWeight: 500, color: '#185FA5' }}>
                                            {resultado.numero_intento}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#6c757d' }}>Intento</div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <button className="btn btn-primary w-100" style={{ borderRadius: 10 }}
                        onClick={() => router.push('/alumno/resultados')}>
                        Ver mis resultados
                    </button>
                </div>
            </div>
        </div>
    );

    const pregunta = test.preguntas[preguntaActual];

    // ── Pantalla del test ────────────────────────────────────────────────
    return (
        <div className="min-vh-100" style={{ background: '#f8f9fa' }}>

            {/* Barra superior */}
            <div className="bg-white border-bottom px-4 py-3 d-flex align-items-center justify-content-between"
                style={{ position: 'sticky', top: 0, zIndex: 100 }}>
                <div>
                    <div style={{ fontSize: 15, fontWeight: 500 }}>{test.titulo}</div>
                    <div style={{ fontSize: 12, color: '#6c757d' }}>
                        {preguntasRespondidas} de {test.total_preguntas} respondidas
                    </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                    {tiempoRestante !== null && (
                        <div style={{
                            background: colorTemporizador(),
                            color: '#fff',
                            padding: '6px 16px',
                            borderRadius: 8,
                            fontSize: 18,
                            fontWeight: 500,
                            fontVariantNumeric: 'tabular-nums',
                            minWidth: 80,
                            textAlign: 'center',
                        }}>
                            <i className="bi bi-clock me-2" style={{ fontSize: 14 }}></i>
                            {formatearTiempo(tiempoRestante)}
                        </div>
                    )}
                    <button className="btn btn-success" style={{ borderRadius: 8 }}
                        onClick={entregarTest} disabled={entregando}>
                        {entregando ? 'Entregando...' : 'Entregar'}
                    </button>
                </div>
            </div>

            <div className="container py-4" style={{ maxWidth: 760 }}>
                <div className="row g-4">

                    {/* Pregunta actual */}
                    <div className="col-12 col-md-8">
                        <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                            <div className="card-body p-4">
                                <div className="d-flex align-items-center gap-2 mb-4">
                                    <span style={{
                                        width: 32, height: 32, borderRadius: '50%',
                                        background: '#185FA5', color: '#fff',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: 14, fontWeight: 500, flexShrink: 0,
                                    }}>
                                        {preguntaActual + 1}
                                    </span>
                                    <span style={{ fontSize: 12, color: '#6c757d' }}>
                                        de {test.preguntas.length} preguntas
                                    </span>
                                </div>

                                <p style={{ fontSize: 17, lineHeight: 1.6, marginBottom: '1.5rem' }}>
                                    {pregunta.enunciado}
                                </p>

                                {pregunta.tipo_pregunta === 'texto_libre' ? (
                                    <textarea
                                        className="form-control"
                                        rows={4}
                                        placeholder="Escribe tu respuesta aquí..."
                                        value={respuestas[pregunta.id_pregunta] ?? ''}
                                        onChange={(e) => manejarRespuesta(pregunta.id_pregunta, e.target.value)}
                                    />
                                ) : (
                                    <div className="d-flex flex-column gap-2">
                                        {pregunta.opciones.map((opcion) => {
                                            const seleccionada = respuestas[pregunta.id_pregunta] === opcion.id_opcion;
                                            return (
                                                <div key={opcion.id_opcion}
                                                    className="d-flex align-items-center gap-3 p-3 rounded"
                                                    style={{
                                                        border: `1.5px solid ${seleccionada ? '#185FA5' : '#dee2e6'}`,
                                                        background: seleccionada ? '#E6F1FB' : '#fff',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.15s',
                                                    }}
                                                    onClick={() => manejarRespuesta(pregunta.id_pregunta, opcion.id_opcion)}>
                                                    <div style={{
                                                        width: 20, height: 20, borderRadius: '50%',
                                                        border: `2px solid ${seleccionada ? '#185FA5' : '#dee2e6'}`,
                                                        background: seleccionada ? '#185FA5' : '#fff',
                                                        flexShrink: 0, display: 'flex',
                                                        alignItems: 'center', justifyContent: 'center',
                                                    }}>
                                                        {seleccionada && (
                                                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }}></div>
                                                        )}
                                                    </div>
                                                    <span style={{ fontSize: 15 }}>{opcion.texto_opcion}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Navegación */}
                                <div className="d-flex justify-content-between mt-4">
                                    <button className="btn btn-outline-secondary"
                                        style={{ borderRadius: 8 }}
                                        onClick={preguntaAnterior}
                                        disabled={preguntaActual === 0}>
                                        <i className="bi bi-arrow-left me-1"></i>Anterior
                                    </button>
                                    <button className="btn btn-outline-primary"
                                        style={{ borderRadius: 8 }}
                                        onClick={preguntaSiguiente}
                                        disabled={preguntaActual === test.preguntas.length - 1}>
                                        Siguiente<i className="bi bi-arrow-right ms-1"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Panel de navegación */}
                    <div className="col-12 col-md-4">
                        <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                            <div className="card-body p-3">
                                <div style={{ fontSize: 12, color: '#6c757d', marginBottom: '0.75rem', fontWeight: 500 }}>
                                    NAVEGACIÓN
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                                    {test.preguntas.map((p, indice) => {
                                        const respondida = respuestas[p.id_pregunta] !== undefined;
                                        const esActual = indice === preguntaActual;
                                        return (
                                            <button key={indice}
                                                onClick={() => irAPregunta(indice)}
                                                style={{
                                                    width: '100%', aspectRatio: '1',
                                                    borderRadius: 8, border: 'none',
                                                    fontSize: 13, fontWeight: 500, cursor: 'pointer',
                                                    background: esActual ? '#185FA5' : respondida ? '#EAF3DE' : '#f8f9fa',
                                                    color: esActual ? '#fff' : respondida ? '#3B6D11' : '#6c757d',
                                                    outline: esActual ? '2px solid #185FA5' : 'none',
                                                    outlineOffset: 2,
                                                }}>
                                                {indice + 1}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="mt-3 d-flex flex-column gap-1" style={{ fontSize: 12 }}>
                                    <div className="d-flex align-items-center gap-2">
                                        <div style={{ width: 12, height: 12, borderRadius: 3, background: '#185FA5' }}></div>
                                        <span className="text-muted">Pregunta actual</span>
                                    </div>
                                    <div className="d-flex align-items-center gap-2">
                                        <div style={{ width: 12, height: 12, borderRadius: 3, background: '#EAF3DE' }}></div>
                                        <span className="text-muted">Respondida</span>
                                    </div>
                                    <div className="d-flex align-items-center gap-2">
                                        <div style={{ width: 12, height: 12, borderRadius: 3, background: '#f8f9fa', border: '1px solid #dee2e6' }}></div>
                                        <span className="text-muted">Sin responder</span>
                                    </div>
                                </div>

                                <div className="mt-3 pt-3" style={{ borderTop: '0.5px solid #dee2e6' }}>
                                    <div style={{ fontSize: 12, color: '#6c757d', marginBottom: 4 }}>Progreso</div>
                                    <div className="progress" style={{ height: 6, borderRadius: 3 }}>
                                        <div className="progress-bar"
                                            style={{
                                                width: `${(preguntasRespondidas / test.total_preguntas) * 100}%`,
                                                background: '#185FA5',
                                            }}>
                                        </div>
                                    </div>
                                    <div style={{ fontSize: 12, color: '#6c757d', marginTop: 4 }}>
                                        {preguntasRespondidas}/{test.total_preguntas} respondidas
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}