'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { obtenerTest, agregarPregunta, actualizarPregunta, eliminarPregunta, eliminarOpcion } from '@/servicios/api';
import Link from 'next/link';

const TIPOS_PREGUNTA = [
    { valor: 'opcion_multiple', etiqueta: 'Opción múltiple' },
    { valor: 'verdadero_falso', etiqueta: 'Verdadero / Falso' },
    { valor: 'texto_libre',     etiqueta: 'Texto libre' },
];

const preguntaVacia = () => ({
    enunciado:     '',
    tipo_pregunta: 'opcion_multiple',
    opciones: [
        { texto_opcion: '', es_correcta: false },
        { texto_opcion: '', es_correcta: false },
    ],
});

export default function PaginaPreguntasTest() {
    const { idTest } = useParams();
    const [test, setTest]                       = useState(null);
    const [cargando, setCargando]               = useState(true);
    const [error, setError]                     = useState('');
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [preguntaEditando, setPreguntaEditando]   = useState(null);
    const [formulario, setFormulario]           = useState(preguntaVacia());
    const [guardando, setGuardando]             = useState(false);

    useEffect(() => {
        cargarTest();
    }, [idTest]);

    const cargarTest = async () => {
        try {
            const respuesta = await obtenerTest(idTest);
            setTest(respuesta.data.datos);
        } catch {
            setError('Error al cargar el test.');
        } finally {
            setCargando(false);
        }
    };

    const abrirFormularioNuevo = () => {
        setPreguntaEditando(null);
        setFormulario(preguntaVacia());
        setMostrarFormulario(true);
    };

    const abrirFormularioEditar = (pregunta) => {
        setPreguntaEditando(pregunta);
        setFormulario({
            enunciado:     pregunta.enunciado,
            tipo_pregunta: pregunta.tipo_pregunta,
            opciones:      pregunta.opciones?.map(opcion => ({
                id_opcion:    opcion.id_opcion,
                texto_opcion: opcion.texto_opcion,
                es_correcta:  opcion.es_correcta,
            })) ?? [],
        });
        setMostrarFormulario(true);
    };

    const cerrarFormulario = () => {
        setMostrarFormulario(false);
        setPreguntaEditando(null);
        setFormulario(preguntaVacia());
    };

    const manejarCambioFormulario = (e) => {
        const { name, value } = e.target;
        if (name === 'tipo_pregunta') {
            let opcionesIniciales = [
                { texto_opcion: '', es_correcta: false },
                { texto_opcion: '', es_correcta: false },
            ];
            if (value === 'verdadero_falso') {
                opcionesIniciales = [
                    { texto_opcion: 'Verdadero', es_correcta: true },
                    { texto_opcion: 'Falso',     es_correcta: false },
                ];
            }
            if (value === 'texto_libre') {
                opcionesIniciales = [];
            }
            setFormulario({ ...formulario, tipo_pregunta: value, opciones: opcionesIniciales });
        } else {
            setFormulario({ ...formulario, [name]: value });
        }
    };

    const manejarCambioOpcion = (indice, campo, valor) => {
        const opcionesActualizadas = formulario.opciones.map((opcion, i) => {
            if (campo === 'es_correcta') {
                return { ...opcion, es_correcta: i === indice };
            }
            return i === indice ? { ...opcion, [campo]: valor } : opcion;
        });
        setFormulario({ ...formulario, opciones: opcionesActualizadas });
    };

    const agregarOpcionAlFormulario = () => {
        setFormulario({
            ...formulario,
            opciones: [...formulario.opciones, { texto_opcion: '', es_correcta: false }],
        });
    };

    const eliminarOpcionDelFormulario = (indice) => {
        setFormulario({
            ...formulario,
            opciones: formulario.opciones.filter((_, i) => i !== indice),
        });
    };

    const guardarPregunta = async (e) => {
        e.preventDefault();
        setGuardando(true);
        setError('');

        const hayOpcionCorrecta = formulario.opciones.some(opcion => opcion.es_correcta);
        if (formulario.tipo_pregunta !== 'texto_libre' && !hayOpcionCorrecta) {
            setError('Debes marcar al menos una opción como correcta.');
            setGuardando(false);
            return;
        }

        try {
            const datos = {
                enunciado:     formulario.enunciado,
                tipo_pregunta: formulario.tipo_pregunta,
                opciones:      formulario.opciones.map((opcion, indice) => ({
                    texto_opcion: opcion.texto_opcion,
                    es_correcta:  opcion.es_correcta,
                    orden:        indice,
                })),
            };

            if (preguntaEditando) {
                await actualizarPregunta(preguntaEditando.id_pregunta, {
                    enunciado:     datos.enunciado,
                    tipo_pregunta: datos.tipo_pregunta,
                });
            } else {
                await agregarPregunta(idTest, datos);
            }

            cerrarFormulario();
            cargarTest();
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al guardar la pregunta.');
        } finally {
            setGuardando(false);
        }
    };

    const eliminarPreguntaConfirmado = async (idPregunta) => {
        if (!confirm('¿Eliminar esta pregunta?')) return;
        try {
            await eliminarPregunta(idPregunta);
            cargarTest();
        } catch {
            setError('Error al eliminar la pregunta.');
        }
    };

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    if (!test) return <div className="alert alert-danger">{error}</div>;

    return (
        <div className="container" style={{ maxWidth: 760 }}>
            {/* Cabecera */}
            <div className="d-flex align-items-center gap-3 mb-2">
                <Link href="/profesor/tests" className="btn btn-sm btn-outline-secondary" style={{ borderRadius: 8 }}>
                    <i className="bi bi-arrow-left"></i>
                </Link>
                <div className="flex-grow-1">
                    <h2 className="mb-0" style={{ fontWeight: 500 }}>{test.titulo}</h2>
                    <span className="text-muted" style={{ fontSize: 13 }}>
                        {test.total_preguntas} preguntas
                        {test.tiempo_limite_segundos && ` · ${Math.round(test.tiempo_limite_segundos / 60)} min`}
                    </span>
                </div>
                <button className="btn btn-primary" style={{ borderRadius: 8 }}
                        onClick={abrirFormularioNuevo}>
                    <i className="bi bi-plus-lg me-2"></i>Añadir pregunta
                </button>
            </div>

            {test.publicado && (
                <div className="alert alert-warning mb-4" style={{ borderRadius: 10, fontSize: 14 }}>
                    <i className="bi bi-lock me-2"></i>
                    Este test está publicado. No puedes modificar sus preguntas.
                </div>
            )}

            {error && <div className="alert alert-danger mb-3">{error}</div>}

            {/* Lista de preguntas */}
            {test.preguntas?.length === 0 ? (
                <div className="text-center py-5">
                    <i className="bi bi-question-circle" style={{ fontSize: 48, color: '#dee2e6' }}></i>
                    <p className="text-muted mt-3">Todavía no hay preguntas en este test.</p>
                    <button className="btn btn-primary" onClick={abrirFormularioNuevo}>
                        Añadir primera pregunta
                    </button>
                </div>
            ) : (
                <div className="d-flex flex-column gap-3 mb-4">
                    {test.preguntas.map((pregunta, indice) => (
                        <div key={pregunta.id_pregunta}
                             className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                            <div className="card-body p-4">
                                <div className="d-flex justify-content-between align-items-start mb-2">
                                    <div className="d-flex align-items-center gap-2">
                                        <span style={{
                                            width: 28, height: 28, borderRadius: '50%',
                                            background: '#185FA5', color: '#fff',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: 13, fontWeight: 500, flexShrink: 0,
                                        }}>
                                            {indice + 1}
                                        </span>
                                        <span className="badge rounded-pill" style={{
                                            background: '#f8f9fa', color: '#6c757d',
                                            fontWeight: 400, fontSize: 11,
                                        }}>
                                            {TIPOS_PREGUNTA.find(t => t.valor === pregunta.tipo_pregunta)?.etiqueta}
                                        </span>
                                    </div>
                                    {!test.publicado && (
                                        <div className="d-flex gap-2">
                                            <button className="btn btn-sm btn-outline-secondary"
                                                    style={{ borderRadius: 8 }}
                                                    onClick={() => abrirFormularioEditar(pregunta)}>
                                                <i className="bi bi-pencil"></i>
                                            </button>
                                            <button className="btn btn-sm btn-outline-danger"
                                                    style={{ borderRadius: 8 }}
                                                    onClick={() => eliminarPreguntaConfirmado(pregunta.id_pregunta)}>
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <p className="mb-3" style={{ fontSize: 15 }}>{pregunta.enunciado}</p>

                                {pregunta.opciones && pregunta.opciones.length > 0 && (
                                    <div className="d-flex flex-column gap-2">
                                        {pregunta.opciones.map((opcion) => (
                                            <div key={opcion.id_opcion}
                                                 className="d-flex align-items-center gap-2 px-3 py-2 rounded"
                                                 style={{
                                                     background: opcion.es_correcta ? '#EAF3DE' : '#f8f9fa',
                                                     border: `0.5px solid ${opcion.es_correcta ? '#B5D4A0' : '#dee2e6'}`,
                                                 }}>
                                                <i className={`bi bi-${opcion.es_correcta ? 'check-circle-fill text-success' : 'circle text-muted'}`}
                                                   style={{ fontSize: 14 }}></i>
                                                <span style={{ fontSize: 14 }}>{opcion.texto_opcion}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal formulario pregunta */}
            {mostrarFormulario && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content" style={{ borderRadius: 12, border: 'none' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title">
                                    {preguntaEditando ? 'Editar pregunta' : 'Nueva pregunta'}
                                </h5>
                                <button className="btn-close" onClick={cerrarFormulario}></button>
                            </div>
                            <form onSubmit={guardarPregunta}>
                                <div className="modal-body">
                                    {error && <div className="alert alert-danger">{error}</div>}

                                    <div className="mb-3">
                                        <label className="form-label">Tipo de pregunta</label>
                                        <select name="tipo_pregunta" className="form-select"
                                                value={formulario.tipo_pregunta}
                                                onChange={manejarCambioFormulario}
                                                disabled={!!preguntaEditando}>
                                            {TIPOS_PREGUNTA.map(tipo => (
                                                <option key={tipo.valor} value={tipo.valor}>{tipo.etiqueta}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Enunciado <span className="text-danger">*</span></label>
                                        <textarea name="enunciado" className="form-control" rows={3}
                                                  placeholder="Escribe la pregunta aquí..."
                                                  value={formulario.enunciado}
                                                  onChange={manejarCambioFormulario} required />
                                    </div>

                                    {formulario.tipo_pregunta !== 'texto_libre' && (
                                        <div>
                                            <label className="form-label d-flex justify-content-between">
                                                <span>Opciones <span className="text-danger">*</span></span>
                                                <span className="text-muted" style={{ fontSize: 12 }}>
                                                    Marca la opción correcta
                                                </span>
                                            </label>
                                            <div className="d-flex flex-column gap-2 mb-2">
                                                {formulario.opciones.map((opcion, indice) => (
                                                    <div key={indice} className="d-flex align-items-center gap-2">
                                                        <input type="radio"
                                                               className="form-check-input mt-0"
                                                               name="opcion_correcta"
                                                               checked={opcion.es_correcta}
                                                               onChange={() => manejarCambioOpcion(indice, 'es_correcta', true)}
                                                               disabled={formulario.tipo_pregunta === 'verdadero_falso'} />
                                                        <input type="text"
                                                               className="form-control form-control-sm"
                                                               placeholder={`Opción ${indice + 1}`}
                                                               value={opcion.texto_opcion}
                                                               onChange={(e) => manejarCambioOpcion(indice, 'texto_opcion', e.target.value)}
                                                               disabled={formulario.tipo_pregunta === 'verdadero_falso'}
                                                               required />
                                                        {formulario.tipo_pregunta === 'opcion_multiple' && formulario.opciones.length > 2 && (
                                                            <button type="button"
                                                                    className="btn btn-sm btn-outline-danger"
                                                                    style={{ borderRadius: 6 }}
                                                                    onClick={() => eliminarOpcionDelFormulario(indice)}>
                                                                <i className="bi bi-x"></i>
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                            {formulario.tipo_pregunta === 'opcion_multiple' && (
                                                <button type="button"
                                                        className="btn btn-sm btn-outline-secondary"
                                                        style={{ borderRadius: 8 }}
                                                        onClick={agregarOpcionAlFormulario}>
                                                    <i className="bi bi-plus me-1"></i>Añadir opción
                                                </button>
                                            )}
                                        </div>
                                    )}

                                    {formulario.tipo_pregunta === 'texto_libre' && (
                                        <div className="p-3 rounded" style={{ background: '#f8f9fa', fontSize: 13, color: '#6c757d' }}>
                                            <i className="bi bi-info-circle me-2"></i>
                                            Las preguntas de texto libre requieren corrección manual del profesor.
                                        </div>
                                    )}
                                </div>
                                <div className="modal-footer border-0 pt-0">
                                    <button type="button" className="btn btn-outline-secondary"
                                            style={{ borderRadius: 8 }} onClick={cerrarFormulario}>
                                        Cancelar
                                    </button>
                                    <button type="submit" className="btn btn-primary"
                                            style={{ borderRadius: 8 }} disabled={guardando}>
                                        {guardando ? 'Guardando...' : preguntaEditando ? 'Guardar cambios' : 'Añadir pregunta'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}